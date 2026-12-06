import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { PRAttachments } from '../components/PRAttachments';
import { api } from '../services/api';

afterEach(() => {
  vi.restoreAllMocks();
});

it('recovers from a failed attachment list and accepts a retry after an upload error', async () => {
  const file = new File(['image bytes'], 'preview.png', { type: 'image/png' });
  const attachment = { id: 2, filename: file.name, media_type: file.type };
  vi.spyOn(api, 'listAttachments').mockRejectedValueOnce(new Error('Network disconnected')).mockResolvedValue([]);
  const upload = vi.spyOn(api, 'uploadAttachment').mockRejectedValueOnce(new Error('Invalid image')).mockResolvedValue(attachment);
  vi.spyOn(api, 'getAttachment').mockRejectedValue(new Error('Preview unavailable'));
  const remove = vi.spyOn(api, 'deleteAttachment').mockResolvedValue();
  render(<PRAttachments prId={1} />);

  const input = screen.getByLabelText('Attach a screenshot');
  expect(await screen.findByRole('alert')).toHaveTextContent('Network disconnected');
  expect(input).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Retry loading screenshots' }));
  await screen.findByText('No screenshots attached.');

  fireEvent.change(input, { target: { files: [new File(['text'], 'note.txt', { type: 'text/plain' })] } });
  expect(await screen.findByRole('alert')).toHaveTextContent('Select a PNG');
  expect(upload).not.toHaveBeenCalled();

  fireEvent.change(input, { target: { files: [file] } });
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid image');
  fireEvent.change(input, { target: { files: [file] } });
  await screen.findByText('preview.png');
  expect(upload).toHaveBeenCalledTimes(2);

  fireEvent.click(screen.getByRole('button', { name: 'Remove preview.png' }));
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Remove preview.png' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm removal' }));
  await waitFor(() => expect(remove).toHaveBeenCalledWith(1, 2));
  await screen.findByText('No screenshots attached.');
});
