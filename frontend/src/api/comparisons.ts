type ComparisonUploadFiles = {
  original: File;
  revised: File;
};

export type ComparisonUploadResponse = {
  run_id: string;
  status: string;
  original: {
    filename: string;
    size: number;
  };
  revised: {
    filename: string;
    size: number;
  };
};

type ErrorResponse = {
  detail?: string;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const COMPARISONS_URL = `${API_BASE_URL}/comparisons`;

export async function submitComparison(
  files: ComparisonUploadFiles,
): Promise<ComparisonUploadResponse> {
  const formData = new FormData();

  formData.append("original", files.original);
  formData.append("revised", files.revised);

  const response = await fetch(COMPARISONS_URL, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorBody = (await response.json()) as ErrorResponse;
    throw new Error(errorBody.detail ?? "Failed to upload comparison files.");
  }

  return (await response.json()) as ComparisonUploadResponse;
}
