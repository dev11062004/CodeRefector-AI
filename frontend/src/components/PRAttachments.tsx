import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { api } from '../services/api';
import { PRAttachment } from '../types';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

const acceptedTypes = ['image/png', 'image/jpeg', 'image/webp'];
const maxSize = 5 * 1024 * 1024;

function ScreenshotPreview({ prId, attachment }: { prId: number; attachment: PRAttachment }) {
  const [url, setUrl] = useState<string>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    api.getAttachment(prId, attachment.id, controller.signal).then((blob) => {
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [prId, attachment.id, attempt]);

  if (error) {
    return (
      <div className="h-36 grid place-content-center gap-2 text-sm text-muted-foreground text-center">
        Preview unavailable
        <Button size="sm" variant="secondary" onClick={() => {
          setError(false);
          setUrl(undefined);
          setAttempt((value) => value + 1);
        }}>Retry preview</Button>
      </div>
    );
  }
  if (!url) return <div className="h-36 grid place-content-center text-sm text-muted-foreground">Loading preview…</div>;

  return (
    <a href={url} target="_blank" rel="noreferrer" aria-label={`Open full-size ${attachment.filename}`}>
      <img src={url} alt={attachment.filename} className="h-36 w-full object-contain bg-muted" onError={() => setError(true)} />
    </a>
  );
}

export function PRAttachments({ prId }: { prId: number }) {
  const [attachments, setAttachments] = useState<PRAttachment[] | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number>();

  useEffect(() => {
    const controller = new AbortController();
    api.listAttachments(prId, controller.signal).then(setAttachments).catch((err: Error) => {
      if (!controller.signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [prId, loadAttempt]);

  async function upload(file: File) {
    if (!acceptedTypes.includes(file.type) || !file.size || file.size > maxSize) {
      setError('Select a PNG, JPEG, or WebP image up to 5 MB.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const uploaded = await api.uploadAttachment(prId, file);
      setAttachments((previous) => {
        const items = previous ?? [];
        return items.some((item) => item.id === uploaded.id) ? items : [...items, uploaded];
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload the screenshot.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(attachmentId: number) {
    setBusy(true);
    setError(null);
    try {
      await api.deleteAttachment(prId, attachmentId);
      setAttachments((previous) => previous?.filter((item) => item.id !== attachmentId) ?? []);
      setConfirmDelete(undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove the screenshot.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card elevation="default" className="p-5 space-y-4">
      <div className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold"><ImagePlus className="h-4 w-4" /> Screenshots</h2>
        <p id="screenshot-limits" className="text-xs text-muted-foreground">PNG, JPEG, or WebP. Up to 5 MB and 16 megapixels per image. Maximum eight per pull request.</p>
        <label className="block text-sm font-medium" htmlFor="pr-screenshot">Attach a screenshot</label>
        <input
          id="pr-screenshot" type="file" accept={acceptedTypes.join(',')} aria-describedby="screenshot-limits"
          disabled={busy || !attachments || attachments.length >= 8}
          className="block text-sm max-w-full text-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-foreground disabled:opacity-50"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void upload(file);
          }}
        />
      </div>
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
      {busy && <p role="status" className="text-sm text-muted-foreground">Saving changes…</p>}
      {attachments === null && (error ? (
        <Button size="sm" variant="secondary" onClick={() => {
          setError(null);
          setLoadAttempt((value) => value + 1);
        }}>Retry loading screenshots</Button>
      ) : <p role="status" className="text-sm text-muted-foreground">Loading screenshots…</p>)}
      {attachments?.length === 0 && <p className="text-sm text-muted-foreground">No screenshots attached.</p>}
      {!!attachments?.length && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {attachments.map((attachment) => (
            <li key={attachment.id} className="min-w-0 overflow-hidden rounded-lg border border-border">
              <ScreenshotPreview prId={prId} attachment={attachment} />
              <div className="p-3 space-y-2">
                <p className="text-sm break-all">{attachment.filename}</p>
                {confirmDelete === attachment.id ? (
                  <div className="flex gap-2">
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => void remove(attachment.id)}>Confirm removal</Button>
                    <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmDelete(undefined)}>Cancel</Button>
                  </div>
                ) : (
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirmDelete(attachment.id)} aria-label={`Remove ${attachment.filename}`}>Remove</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
