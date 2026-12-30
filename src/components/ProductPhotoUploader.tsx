import { ImagePlus, Link2, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { getAdminCopy, type AdminLang } from '../lib/adminI18n';
import { uploadProductPhotoFile } from '../lib/storeRepo';

export const STUDIO_IMAGE_PRESETS = [
  { label: 'Light Laptop', url: '/src/assets/images/boutique_laptop_light_1798525899555.jpg' },
  { label: 'Light PC Tower', url: '/src/assets/images/boutique_pc_light_1798525899152.jpg' },
  { label: 'Light Printer', url: '/src/assets/images/boutique_printer_light_1798525899634.jpg' },
  { label: 'Light Monitor', url: '/src/assets/images/boutique_monitor_light_1798525900008.jpg' },
  { label: 'Dark Laptop', url: '/src/assets/images/texnolux_laptop_dark.jpg' },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Unable to read selected image file.'));
    reader.readAsDataURL(file);
  });

  if (file.size <= 220 * 1024 && file.type === 'image/webp') {
    return rawDataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/webp', 0.84));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

interface ProductPhotoUploaderProps {
  value: string;
  adminLang?: AdminLang;
  onChange: (nextUrl: string) => void;
  onUploadCreated?: (uploadedUrl: string) => void;
}

export function ProductPhotoUploader({
  value,
  adminLang = 'en',
  onChange,
  onUploadCreated,
}: ProductPhotoUploaderProps) {
  const t = getAdminCopy(adminLang);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [storageWarning, setStorageWarning] = useState('');

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setStorageWarning('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError(t.errFileType);
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError(t.errFileSize);
      return;
    }
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const uploaded = await uploadProductPhotoFile(dataUrl);
      setImgFailed(false);
      if (uploaded.warning) {
        setStorageWarning(uploaded.warning);
      }
      onUploadCreated?.(uploaded.url);
      onChange(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlDraft.trim();
    setError('');
    if (!trimmed) {
      setShowUrlInput(false);
      return;
    }
    if (!trimmed.startsWith('https://') && !trimmed.startsWith('/src/assets/images/')) {
      setError(t.errUrlHttps);
      return;
    }
    if (trimmed.length > 300) {
      setError(t.errUrlLen);
      return;
    }
    setImgFailed(false);
    onChange(trimmed);
    setUrlDraft('');
    setShowUrlInput(false);
  };

  const handleRemove = () => {
    setError('');
    setImgFailed(false);
    onChange('');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
          {t.photoLabel}
        </label>
        <button
          type="button"
          onClick={() => {
            setShowUrlInput((prev) => !prev);
            setUrlDraft(value.startsWith('https://') ? value : '');
            setError('');
          }}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)] hover:underline underline-offset-4 cursor-pointer"
        >
          <Link2 className="h-3 w-3" />
          {showUrlInput ? t.hideUrl : t.pasteUrl}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {value ? (
        <div className="group relative overflow-hidden rounded-xl border hairline-gold bg-[var(--tl-bg-warm)]">
          <div className="aspect-[16/10] w-full flex items-center justify-center overflow-hidden bg-[var(--tl-media-bg)]">
            {!imgFailed ? (
              <img
                src={value}
                alt="Product studio preview"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs text-[var(--tl-ink-muted)]">{t.previewUnavailable}</span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3 py-2.5">
            <span className="truncate font-mono text-[11px] text-[var(--tl-ink-muted)]">
              {value.startsWith('https://firebasestorage.googleapis.com/')
                ? t.cloudPhoto
                : value.startsWith('/uploads/')
                ? t.uploadedPhoto
                : value.startsWith('/src/assets/images/')
                ? t.studioPreset
                : value}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-lg border hairline-gold bg-[var(--tl-bg-warm)] px-2.5 py-1 text-[11px] font-medium text-[var(--tl-ink)] hover:border-[var(--tl-border-strong)] whitespace-nowrap cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Upload className="h-3 w-3 text-[var(--tl-gold)]" />
                )}
                {t.btnChange}
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={handleRemove}
                aria-label={t.btnRemove}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-700 dark:text-red-300 hover:bg-red-500/20 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                {t.btnRemove}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 text-center transition-colors cursor-pointer ${
            dragActive
              ? 'border-[var(--tl-gold)] bg-[var(--tl-gold-soft)]'
              : 'border-[var(--tl-border-strong)] bg-[var(--tl-bg-warm)] hover:bg-[var(--tl-gold-soft)]/50'
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-[var(--tl-gold)]" />
              <span className="text-xs font-medium text-[var(--tl-ink)]">{t.uploadingPhoto}</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-6 w-6 text-[var(--tl-gold)]" />
              <span className="text-xs font-semibold text-[var(--tl-ink)]">
                {t.uploadHint}
              </span>
              <span className="text-[11px] text-[var(--tl-ink-muted)]">{t.uploadFormats}</span>
            </>
          )}
        </button>
      )}

      {showUrlInput && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://example.com/laptop-photo.jpg"
            className="h-9 flex-1 rounded-lg border border-[var(--tl-border-subtle)] bg-[var(--tl-surface)] px-3 text-xs text-[var(--tl-ink)] placeholder:text-[var(--tl-ink-muted)] focus:border-[var(--tl-gold)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="gold-gradient h-9 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            {t.useUrl}
          </button>
        </div>
      )}

      {storageWarning && (
        <p className="text-[11px] leading-relaxed text-[var(--tl-gold-text)] dark:text-[var(--tl-gold)]">
          {storageWarning}
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Quick studio presets */}
      <div>
        <p className="mb-1.5 text-[11px] text-[var(--tl-ink-muted)]">{t.orChoosePreset}</p>
        <div className="grid grid-cols-5 gap-1.5">
          {STUDIO_IMAGE_PRESETS.map((preset) => {
            const active = value === preset.url;
            return (
              <button
                key={preset.url}
                type="button"
                title={preset.label}
                onClick={() => {
                  setImgFailed(false);
                  onChange(preset.url);
                }}
                className={`overflow-hidden rounded-lg border bg-[var(--tl-media-bg)] transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--tl-gold)] ring-2 ring-[var(--tl-gold)]/35'
                    : 'hairline-gold opacity-85 hover:opacity-100 hover:border-[var(--tl-border-strong)]'
                }`}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="aspect-[4/3] w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
