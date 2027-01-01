import { useRef, useState, type ChangeEvent } from 'react';
import { UploadIcon } from '@/components/icons';
import { image as uploadImageRoute } from '@/routes/admin/uploads';

export type UploadFolder = 'products' | 'services';

export function ImageUploadButton({
    folder,
    onUploaded,
    label = 'Upload image',
    compact = false,
    className = '',
}: {
    folder: UploadFolder;
    onUploaded: (url: string) => void;
    label?: string;
    compact?: boolean;
    className?: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        setUploading(true);
        setError(null);

        const body = new FormData();
        body.append('image', file);
        body.append('folder', folder);

        try {
            const token =
                document
                    .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '';

            const response = await fetch(uploadImageRoute().url, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                credentials: 'same-origin',
                body,
            });

            const data = (await response.json().catch(() => null)) as {
                url?: string;
                message?: string;
                errors?: Record<string, string[]>;
            } | null;

            if (!response.ok || !data?.url) {
                throw new Error(
                    data?.errors?.image?.[0] ??
                        data?.errors?.folder?.[0] ??
                        data?.message ??
                        'Upload failed. Please try again.',
                );
            }

            onUploaded(data.url);
        } catch (caught) {
            setError(
                caught instanceof Error
                    ? caught.message
                    : 'Upload failed. Please try again.',
            );
        } finally {
            setUploading(false);
        }
    };

    return (
        <span
            className={`inline-flex shrink-0 flex-col items-start gap-1 ${className}`}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon,.ico,image/avif"
                className="sr-only"
                aria-label={label}
                onChange={(event) => void handleFile(event)}
            />
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-line bg-white font-semibold text-ink transition-colors hover:border-brand hover:text-brand disabled:cursor-wait disabled:opacity-60 ${
                    compact ? 'h-[34px] px-2.5 text-sm' : 'h-10 px-3 text-sm'
                }`}
            >
                <UploadIcon className="h-3.5 w-3.5" aria-hidden="true" />
                {uploading ? 'Uploading…' : label}
            </button>
            {error ? (
                <span
                    role="alert"
                    className="max-w-[220px] text-sm leading-tight text-red-600"
                >
                    {error}
                </span>
            ) : null}
        </span>
    );
}
