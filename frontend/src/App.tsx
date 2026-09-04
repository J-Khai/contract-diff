import { useState } from "react";
import "./App.css";
import { submitComparison } from "./api/comparisons";
import type { ComparisonUploadResponse } from "./api/comparisons";
import DualFileUpload from "./components/DualFileUpload";

function App() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [comparisonResult, setComparisonResult] =
    useState<ComparisonUploadResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleCompare(files: {
    original: File;
    revised: File;
  }) {
    setIsSubmitting(true);
    setComparisonResult(null);
    setErrorMessage(null);

    try {
      const result = await submitComparison(files);
      setComparisonResult(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to upload comparison files.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Compare contracts</h1>
      <p>Upload the original and revised contracts.</p>

      <DualFileUpload
        isCompareDisabled={isSubmitting}
        onCompare={handleCompare}
      />

      {isSubmitting && <p role="status">Uploading contracts...</p>}

      {comparisonResult && (
        <section role="status">
          <h2>Comparison upload accepted</h2>
          <p>Run ID: {comparisonResult.run_id}</p>
          <p>
            Original:{comparisonResult.original.filename},{" "}
            {comparisonResult.original.size} bytes
          </p>
          <p>
            Revised: {comparisonResult.revised.filename}, {" "}
            {comparisonResult.revised.size} bytes
          </p>
        </section>
      )}

      {errorMessage && <p role="alert">{errorMessage}</p>}
    </main>
  );
}

export default App;
