import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, RotateCcw, Trash2, Upload } from 'lucide-react';

interface ImageUploadFieldProps {
  value: string;
  onChange: (nextValue: string) => void;
  label?: string;
  maxSizeMb?: number;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  value,
  onChange,
  label = 'Upload Image',
  maxSizeMb = 2,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Unsupported format. Please upload a JPG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }

    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`Image exceeds ${maxSizeMb} MB limit. Please choose a smaller file.`);
      e.target.value = '';
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviousValue(value);
        onChange(reader.result);
      } else {
        setError('Could not read the selected image file.');
      }
      setLoading(false);
    };
    reader.onerror = () => {
      setError('Failed to process image upload.');
      setLoading(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-[#17251D] dark:text-[#ECEFED]">
          {label}
        </label>
        <span className="text-[11px] text-[#718078]">JPG, PNG, WebP • Max {maxSizeMb} MB</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="relative overflow-hidden rounded-2xl border border-dashed border-[#D5DDD4] bg-[#F7F8F3]/60 dark:border-[#2A302D] dark:bg-[#141816]">
        {loading ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-xs text-[#718078]">
            <Loader2 className="h-6 w-6 animate-spin text-[#174D35]" />
            <span>Uploading image...</span>
          </div>
        ) : value ? (
          <img src={value} alt="Preview" className="h-40 w-full object-cover" />
        ) : (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-xs text-[#718078]">
            <ImageIcon className="h-7 w-7 opacity-60" />
            <span>No image selected</span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs font-medium text-[#D94C4C]" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D35] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123D2A] disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          {value ? 'Replace Image' : 'Upload Image'}
        </button>

        {previousValue !== null && (
          <button
            type="button"
            onClick={() => {
              onChange(previousValue);
              setPreviousValue(null);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EBE5] bg-white px-3 py-1.5 text-xs font-semibold text-[#17251D] hover:bg-[#F7F8F3] dark:border-[#2A302D] dark:bg-[#191D1B] dark:text-[#ECEFED]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Cancel Selection
          </button>
        )}

        {value && (
          <button
            type="button"
            onClick={() => {
              setPreviousValue(value);
              onChange('');
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-[#D94C4C] hover:bg-rose-100 dark:border-rose-900/40 dark:bg-rose-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </button>
        )}
      </div>
    </div>
  );
};
