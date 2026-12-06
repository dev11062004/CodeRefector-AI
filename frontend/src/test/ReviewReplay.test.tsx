import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ReviewReplay } from '../components/ReviewReplay';
import { api } from '../services/api';
import { ReviewReplayResult } from '../types';

afterEach(() => {
  vi.restoreAllMocks();
});

it('filters findings and checks same-commit output using the selected review pair', async () => {
  const older = { rule_id: 'BUG002', severity: 'medium', file_path: 'settings.py', line_number: 14, message: 'Mutable argument.' };
  const newer = { ...older, severity: 'high' };
  const initial: ReviewReplayResult = {
    runs: [
      { id: 3, commit_sha: 'bbbbbbb', completed_at: null },
      { id: 2, commit_sha: 'bbbbbbb', completed_at: null },
      { id: 1, commit_sha: 'aaaaaaa', completed_at: null },
    ],
    comparison: {
      before_id: 1, after_id: 3, same_commit: false, is_current_head: true,
      changes: [
        { status: 'retained', before: [older], after: [{ ...newer, line_number: 23 }] },
        { status: 'ambiguous', before: [older, older], after: [newer] },
      ],
    },
  };
  const request = vi.spyOn(api, 'getReviewReplay').mockResolvedValueOnce(initial).mockResolvedValueOnce({
    ...initial,
    comparison: {
      before_id: 2, after_id: 3, same_commit: true, is_current_head: true,
      changes: [{ status: 'retained', before: [older], after: [newer] }],
    },
  });
  render(<ReviewReplay />);
  expect(await screen.findByText('settings.py:23')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: /ambiguous groups/i }));
  expect(screen.queryByText('settings.py:23')).not.toBeInTheDocument();
  expect(screen.getByText(/their locations are listed without pairing/i)).toBeVisible();

  fireEvent.change(screen.getByLabelText('Baseline review'), { target: { value: '3' } });
  expect(screen.getByRole('button', { name: 'Compare reviews' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Compare same-commit reruns' }));
  expect(await screen.findByText(/both reviews were recorded for the same commit/i)).toBeVisible();
  expect(screen.getByText(/severity changed from medium to high/i)).toBeVisible();
  expect(request).toHaveBeenLastCalledWith(undefined, { before: 2, after: 3 }, expect.any(AbortSignal));
});
