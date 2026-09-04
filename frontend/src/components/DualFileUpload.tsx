import { useState } from "react";
import type { ChangeEvent } from "react";
import type { ContractSelection, FileErrors } from "../types/comparison";
import { validateFile, isSameFile } from "../utils/fileValidation";

type DualFileUploadProps = {
  isCompareDisabled?: boolean;
  onCompare?: (files: {
    original: File;
    revised: File;
  }) => void;
};

function DualFileUpload({
  isCompareDisabled = false,
  onCompare,
}: DualFileUploadProps) {
  const [files, setFiles] = useState<ContractSelection>({
    original: null,
    revised: null,
  });

  const [errors, setErrors] = useState<FileErrors>({
    original: null,
    revised: null,
  });

  function handleOriginalChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;

    if (!selectedFile) {
      setFiles((current) => ({ ...current, original: null }));
      setErrors((current) => ({ ...current, original: null }));
      return;
    }

    const validationError = validateFile(selectedFile);
    if (validationError) {
      setErrors((current) => ({ ...current, original: validationError }));
      setFiles((current) => ({ ...current, original: null }));
      return;
    }

    if (isSameFile(selectedFile, files.revised)) {
      setErrors((current) => ({
        ...current,
        original: "Cannot select the same contract in both slots.",
      }));
      setFiles((current) => ({ ...current, original: null }));
      return;
    }

    setErrors((current) => ({ ...current, original: null }));
    setFiles((current) => ({ ...current, original: selectedFile }));
  }

  function handleRevisedChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;

    if (!selectedFile) {
      setFiles((current) => ({ ...current, revised: null }));
      setErrors((current) => ({ ...current, revised: null }));
      return;
    }

    const validationError = validateFile(selectedFile);
    if (validationError) {
      setErrors((current) => ({ ...current, revised: validationError }));
      setFiles((current) => ({ ...current, revised: null }));
      return;
    }

    if (isSameFile(selectedFile, files.original)) {
      setErrors((current) => ({
        ...current,
        revised: "Cannot select the same contract in both slots.",
      }));
      setFiles((current) => ({ ...current, revised: null }));
      return;
    }

    setErrors((current) => ({ ...current, revised: null }));
    setFiles((current) => ({ ...current, revised: selectedFile }));
  }

  const canCompare =
    files.original !== null &&
    files.revised !== null &&
    !errors.original &&
    !errors.revised;

  function handleCompare() {
    if (!files.original || !files.revised || errors.original || errors.revised) {
      return;
    }

    onCompare?.({
      original: files.original,
      revised: files.revised,
    });
  }

  return (
    <section>
      <h2>Select your contracts</h2>

      <div>
        <label htmlFor="original-contract">Original contract</label>
        <input
          id="original-contract"
          type="file"
          accept=".pdf,.docx"
          onChange={handleOriginalChange}
        />
        {files.original && <p>Selected file: {files.original.name}</p>}
        {errors.original && <p role="alert">{errors.original}</p>}
      </div>

      <div>
        <label htmlFor="revised-contract">Revised contract</label>
        <input
          id="revised-contract"
          type="file"
          accept=".pdf,.docx"
          onChange={handleRevisedChange}
        />
        {files.revised && <p>Selected file: {files.revised.name}</p>}
        {errors.revised && <p role="alert">{errors.revised}</p>}
      </div>

      <button
        type="button"
        disabled={!canCompare || isCompareDisabled}
        onClick={handleCompare}
      >
        Compare contracts
      </button>
    </section>
  );
}

export default DualFileUpload;
