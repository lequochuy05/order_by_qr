import { Camera, ImageIcon, Upload, User } from 'lucide-react';

import FormLabel from './FormLabel.jsx';

const ImageUploadField = ({
  label = 'Hình ảnh',
  preview,
  onChange,
  inputId,
  variant = 'cover',
  helperText = 'Click để tải ảnh lên (Max 5MB)',
  changeLabel = 'Thay đổi',
  className = '',
}) => {
  if (variant === 'avatar') {
    return (
      <div className={`flex justify-center ${className}`}>
        <div className="group relative">
          <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-[var(--qros-white)] bg-[var(--qros-cream)] shadow-lg ring-1 ring-[var(--qros-line)] transition-all group-hover:ring-[var(--qros-forest)]/45">
            {preview ? (
              <img src={preview} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[var(--qros-muted)]">
                <User size={44} />
              </div>
            )}
          </div>
          <label
            htmlFor={inputId}
            className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[var(--qros-white)] bg-[var(--qros-orange)] text-white shadow-md transition-transform hover:scale-110 active:scale-95"
            aria-label={changeLabel}
          >
            <Camera size={16} />
          </label>
          <input id={inputId} type="file" accept="image/*" className="hidden" onChange={onChange} />
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {label && <FormLabel>{label}</FormLabel>}
      <div
        className={`group relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-[20px] border-2 border-dashed p-2 text-center transition-all duration-300 ${
          preview
            ? 'border-[var(--qros-forest)]/45 bg-[var(--qros-cream)]/60'
            : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/50 hover:border-[var(--qros-forest)]/50 hover:bg-[var(--qros-cream)]'
        }`}
      >
        {preview ? (
          <img
            src={preview}
            className="h-full w-full rounded-[14px] object-cover shadow-xs"
            alt="Preview"
          />
        ) : (
          <div className="flex flex-col items-center space-y-2.5 py-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] shadow-xs transition-transform duration-300 group-hover:scale-110 dark:text-[var(--qros-lime)]">
              <ImageIcon size={22} />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold text-[var(--qros-ink)]">Tải ảnh lên</p>
              <p className="text-[11px] font-medium text-[var(--qros-muted)]">{helperText}</p>
            </div>
          </div>
        )}
        <input type="file" id={inputId} className="hidden" accept="image/*" onChange={onChange} />
        <label
          htmlFor={inputId}
          className="absolute inset-0 flex cursor-pointer items-center justify-center bg-[var(--qros-forest)]/55 opacity-0 backdrop-blur-[2px] transition-all duration-200 group-hover:opacity-100"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-2 text-xs font-extrabold text-[var(--qros-forest-ink)] shadow-lg transition-transform hover:scale-105 active:scale-95">
            <Upload size={14} className="text-[var(--qros-orange)]" />
            {preview ? changeLabel : 'Chọn tệp ảnh'}
          </span>
        </label>
      </div>
    </div>
  );
};

export default ImageUploadField;
