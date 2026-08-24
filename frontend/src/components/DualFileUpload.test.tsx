import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import DualFileUpload from './DualFileUpload';

describe('DualFileUpload Component', () => {
  it('renders both file inputs with accessible labels', () => {
    render(<DualFileUpload />);
    expect(screen.getByLabelText(/original contract/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/revised contract/i)).toBeInTheDocument();
  });

  it('begins with Compare button disabled', () => {
    render(<DualFileUpload />);
    const compareButton = screen.getByRole('button', { name: /compare contracts/i });
    expect(compareButton).toBeDisabled();
  });

  it('keeps Compare disabled when only one valid file is selected', async () => {
    const user = userEvent.setup();
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const validFile = new File(['valid content'], 'original.pdf', { type: 'application/pdf' });

    await user.upload(originalInput, validFile);

    const compareButton = screen.getByRole('button', { name: /compare contracts/i });
    expect(compareButton).toBeDisabled();
  });

  it('enables Compare when two valid different files are selected', async () => {
    const user = userEvent.setup();
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const revisedInput = screen.getByLabelText(/revised contract/i);

    const file1 = new File(['content 1'], 'original.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file2 = new File(['content 2'], 'revised.pdf', { type: 'application/pdf', lastModified: 2000 });

    await user.upload(originalInput, file1);
    await user.upload(revisedInput, file2);

    const compareButton = screen.getByRole('button', { name: /compare contracts/i });
    expect(compareButton).toBeEnabled();
  });

  it('displays selected filenames', async () => {
    const user = userEvent.setup();
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const revisedInput = screen.getByLabelText(/revised contract/i);

    const file1 = new File(['content 1'], 'my_original.pdf', { type: 'application/pdf' });
    const file2 = new File(['content 2'], 'my_revised.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

    await user.upload(originalInput, file1);
    await user.upload(revisedInput, file2);

    expect(screen.getByText(/my_original\.pdf/i)).toBeInTheDocument();
    expect(screen.getByText(/my_revised\.docx/i)).toBeInTheDocument();
  });

  it('shows accessible error messages for invalid files', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const invalidFile = new File(['invalid'], 'document.txt', { type: 'text/plain' });

    await user.upload(originalInput, invalidFile);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/only pdf and docx files are supported/i);
  });

  it('clears error when replacing an invalid file with a valid file', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const invalidFile = new File(['invalid'], 'document.txt', { type: 'text/plain' });
    const validFile = new File(['valid'], 'document.pdf', { type: 'application/pdf' });

    await user.upload(originalInput, invalidFile);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.upload(originalInput, validFile);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('invokes onCompare callback once with selected File objects when Compare is clicked', async () => {
    const user = userEvent.setup();
    const handleCompare = vi.fn();
    render(<DualFileUpload onCompare={handleCompare} />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const revisedInput = screen.getByLabelText(/revised contract/i);

    const file1 = new File(['content 1'], 'original.pdf', { type: 'application/pdf', lastModified: 1000 });
    const file2 = new File(['content 2'], 'revised.pdf', { type: 'application/pdf', lastModified: 2000 });

    await user.upload(originalInput, file1);
    await user.upload(revisedInput, file2);

    const compareButton = screen.getByRole('button', { name: /compare contracts/i });
    await user.click(compareButton);

    expect(handleCompare).toHaveBeenCalledTimes(1);
    expect(handleCompare).toHaveBeenCalledWith({ original: file1, revised: file2 });
  });

  it('rejects selecting the same contract in both slots (duplicate file identity rule)', async () => {
    const user = userEvent.setup();
    render(<DualFileUpload />);

    const originalInput = screen.getByLabelText(/original contract/i);
    const revisedInput = screen.getByLabelText(/revised contract/i);

    const fileOriginal = new File(['same content'], 'contract.pdf', { type: 'application/pdf', lastModified: 1600000000000 });
    const fileDuplicate = new File(['same content'], 'contract.pdf', { type: 'application/pdf', lastModified: 1600000000000 });

    await user.upload(originalInput, fileOriginal);
    await user.upload(revisedInput, fileDuplicate);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/cannot select the same contract/i);

    const compareButton = screen.getByRole('button', { name: /compare contracts/i });
    expect(compareButton).toBeDisabled();
  });
});
