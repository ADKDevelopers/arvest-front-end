import React, { useRef, useState } from 'react';
import { Eye, FileText, Image as ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Modal } from './Modal';

export interface UploadedFileData {
  name: string;
  size: number;
  type: string;
  previewUrl: string;
}

interface FileUploadFieldProps {
  label: string;
  accept: string;
  acceptedHint: string;
  maxSizeMB?: number;
  isImageOnly?: boolean;
  value: UploadedFileData | null;
  onChange: (file: UploadedFileData | null) => void;
  required?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  accept,
  acceptedHint,
  maxSizeMB = 5,
  isImageOnly = false,
  value,
  onChange,
  required = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`File exceeds ${maxSizeMB} MB limit (${formatFileSize(file.size)}).`);
      e.target.value = '';
      return;
    }

    const allowedExtensions = accept
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
    const mimeOk = isImageOnly
      ? file.type.startsWith('image/')
      : file.type.startsWith('image/') ||
        file.type === 'application/pdf' ||
        file.type.includes('word') ||
        allowedExtensions.includes(ext);

    if (!mimeOk) {
      setError(`Unsupported file format. Accepted: ${acceptedHint}`);
      e.target.value = '';
      return;
    }

    setError(null);
    const previewUrl = URL.createObjectURL(file);
    onChange({
      name: file.name,
      size: file.size,
      type: file.type || ext.replace('.', '').toUpperCase(),
      previewUrl,
    });
    e.target.value = '';
  };

  const isImg = value ? value.type.startsWith('image/') || isImageOnly : false;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#17251D]">
        {label} {required && <span className="text-[#D94C4C]">*</span>}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {!value ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="neu-inset flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors hover:border-[#174D35]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#174D35]/10 text-[#174D35]">
              {isImageOnly ? <ImageIcon className="h-4 w-4" /> : <Upload className="h-4 w-4" />}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#17251D]">Click to upload {label}</p>
              <p className="text-[11px] text-[#718078]">
                {acceptedHint} • Max {maxSizeMB} MB
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-[#174D35] px-2.5 py-1 text-[11px] font-semibold text-white">
            Browse
          </span>
        </button>
      ) : (
        <div className="neu-surface-soft flex items-center justify-between gap-3 rounded-xl p-2.5">
          <div className="flex min-w-0 items-center gap-3">
            {isImg ? (
              <img
                src={value.previewUrl}
                alt={value.name}
                className="h-11 w-11 shrink-0 rounded-lg border border-[#E6EBE5] object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#174D35]/10 text-[#174D35]">
                <FileText className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#17251D]">{value.name}</p>
              <p className="text-[11px] text-[#718078]">{formatFileSize(value.size)}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="rounded-lg border border-[#E6EBE5] bg-white p-1.5 text-[#174D35] hover:bg-[#F7F8F3]"
              title="Preview"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border border-[#E6EBE5] bg-white p-1.5 text-[#2E8B57] hover:bg-[#F7F8F3]"
              title="Replace"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setError(null);
              }}
              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-[#D94C4C] hover:bg-rose-100"
              title="Remove"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-[11px] font-medium text-[#D94C4C]">{error}</p>}

      <Modal
        open={previewOpen && Boolean(value)}
        onClose={() => setPreviewOpen(false)}
        title={label}
        subtitle={value ? `${value.name} (${formatFileSize(value.size)})` : ''}
        size="md"
      >
        {value &&
          (isImg ? (
            <img
              src={value.previewUrl}
              alt={value.name}
              className="max-h-[65vh] w-full rounded-xl object-contain"
            />
          ) : value.type === 'application/pdf' ? (
            <iframe
              src={value.previewUrl}
              title={value.name}
              className="h-[60vh] w-full rounded-xl border border-[#E6EBE5]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F7F8F3] p-8 text-center">
              <FileText className="h-10 w-10 text-[#174D35]" />
              <p className="mt-3 text-sm font-bold text-[#17251D]">{value.name}</p>
              <p className="mt-1 text-xs text-[#718078]">
                Document ready ({formatFileSize(value.size)})
              </p>
            </div>
          ))}
      </Modal>
    </div>
  );
};
