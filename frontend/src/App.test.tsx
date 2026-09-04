import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { submitComparison } from "./api/comparisons";

vi.mock("./api/comparisons", () => ({
  submitComparison: vi.fn(),
}));

const submitComparisonMock = vi.mocked(submitComparison);

describe("App", () => {
  beforeEach(() => {
    submitComparisonMock.mockReset();
  });

  it("submits the selected files and shows the comparison run id", async () => {
    const user = userEvent.setup();
    const original = new File(["Original contract text"], "original.pdf", {
      type: "application/pdf",
      lastModified: 1000,
    });
    const revised = new File(["Revised contract text"], "revised.pdf", {
      type: "application/pdf",
      lastModified: 2000,
    });

    submitComparisonMock.mockResolvedValue({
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
    });

    render(<App />);

    await user.upload(screen.getByLabelText(/original contract/i), original);
    await user.upload(screen.getByLabelText(/revised contract/i), revised);
    await user.click(screen.getByRole("button", { name: /compare contracts/i }));

    expect(submitComparisonMock).toHaveBeenCalledTimes(1);
    expect(submitComparisonMock).toHaveBeenCalledWith({ original, revised });
    expect(await screen.findByRole("status")).toHaveTextContent(
      /comparison upload accepted/i,
    );
    expect(screen.getByText(/temporary-run-id/i)).toBeInTheDocument();
    expect(screen.getByText(/original\.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/22 bytes/i)).toBeInTheDocument();
    expect(screen.getByText(/revised\.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/21 bytes/i)).toBeInTheDocument();
  });

  it("shows an accessible error when comparison upload fails", async () => {
    const user = userEvent.setup();
    const original = new File(["Original contract text"], "original.pdf", {
      type: "application/pdf",
      lastModified: 1000,
    });
    const revised = new File(["Revised contract text"], "revised.pdf", {
      type: "application/pdf",
      lastModified: 2000,
    });

    submitComparisonMock.mockRejectedValue(
      new Error("Original contract must be a PDF or DOCX file."),
    );

    render(<App />);

    await user.upload(screen.getByLabelText(/original contract/i), original);
    await user.upload(screen.getByLabelText(/revised contract/i), revised);
    await user.click(screen.getByRole("button", { name: /compare contracts/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Original contract must be a PDF or DOCX file.",
    );
  });

  it("disables the compare button while the upload is submitting", async () => {
    const user = userEvent.setup();
    const original = new File(["Original contract text"], "original.pdf", {
      type: "application/pdf",
      lastModified: 1000,
    });
    const revised = new File(["Revised contract text"], "revised.pdf", {
      type: "application/pdf",
      lastModified: 2000,
    });

    submitComparisonMock.mockReturnValue(new Promise(() => {}));

    render(<App />);

    await user.upload(screen.getByLabelText(/original contract/i), original);
    await user.upload(screen.getByLabelText(/revised contract/i), revised);

    const compareButton = screen.getByRole("button", {
      name: /compare contracts/i,
    });

    await user.click(compareButton);

    await waitFor(() => {
      expect(compareButton).toBeDisabled();
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      /uploading contracts/i,
    );
  });
});
