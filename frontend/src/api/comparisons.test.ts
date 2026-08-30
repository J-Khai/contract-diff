import { afterEach, describe, expect, it, vi } from "vitest";
import { submitComparison } from "./comparisons";

describe("submitComparison", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uploads the original and revised files to the comparisons endpoint", async () => {
    const original = new File(["Original contract text"], "original.pdf", {
      type: "application/pdf",
    });
    const revised = new File(["Revised contract text"], "revised.pdf", {
      type: "application/pdf",
    });
    const responseBody = {
      run_id: "temporary-run-id",
      status: "uploaded",
      original: {
        filename: "original.pdf",
        size: 22,
      },
      revised: {
        filename: "revised.pdf",
        size: 21,
      },
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(responseBody), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await submitComparison({ original, revised });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8000/comparisons",
      {
        method: "POST",
        body: expect.any(FormData),
      },
    );

    const requestBody = fetchMock.mock.calls[0]?.[1]?.body;
    expect(requestBody).toBeInstanceOf(FormData);
    expect((requestBody as FormData).get("original")).toBe(original);
    expect((requestBody as FormData).get("revised")).toBe(revised);
    expect(result).toEqual(responseBody);
  });

  it("throws the backend error message when the upload is rejected", async () => {
    const original = new File(["bad"], "original.txt", {
      type: "text/plain",
    });
    const revised = new File(["Revised contract text"], "revised.pdf", {
      type: "application/pdf",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          detail: "Original contract must be a PDF or DOCX file.",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    await expect(submitComparison({ original, revised })).rejects.toThrow(
      "Original contract must be a PDF or DOCX file.",
    );
  });
});
