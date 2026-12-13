import { AlertTriangle, Camera, ImagePlus, Loader2, Sparkles, Upload } from 'lucide-react';
import { formatCurrency, formatDate, formatFileSize } from '@shared/lib';
import { TextField } from '@shared/ui';

const InvoiceOcrUploadSection = ({
  isEn,
  busy,
  scanning,
  selectedFile,
  previewUrl,
  scanError,
  ocrResult,
  rowsCount,
  warnings,
  header,
  onHeaderChange,
  onPickUpload,
  onPickCamera,
  onScanInvoice,
}) => (
  <>
    <div className="grid grid-cols-1 gap-4 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/65 p-4 lg:grid-cols-12">
      <div className="flex flex-col justify-between gap-3 lg:col-span-7">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
            <Sparkles size={18} />
          </div>
          <div>
            <p className="text-sm font-extrabold text-[var(--qros-ink)]">
              {isEn ? '1. Select or Capture Receipt Image' : '1. Chọn hoặc chụp ảnh hóa đơn'}
            </p>
            <p className="text-xs font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Supports JPEG, PNG, WebP up to 5 MB. Clear lighting improves quantity & price accuracy.'
                : 'Hỗ trợ JPEG, PNG, WebP tối đa 5 MB. Ảnh rõ chữ giúp nhận diện số lượng & đơn giá chính xác hơn.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPickUpload}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[var(--qros-lime)]"
          >
            <Upload size={15} />
            {isEn ? 'Upload Photo' : 'Tải ảnh lên'}
          </button>

          <button
            type="button"
            onClick={onPickCamera}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] disabled:cursor-not-allowed disabled:opacity-50 dark:text-[var(--qros-lime)]"
          >
            <Camera size={15} />
            {isEn ? 'Take Photo' : 'Chụp ảnh'}
          </button>

          <button
            type="button"
            onClick={onScanInvoice}
            disabled={!selectedFile || busy}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--qros-orange)] px-4 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {scanning ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {scanning
              ? isEn
                ? 'Scanning Invoice...'
                : 'Đang đọc hóa đơn...'
              : isEn
                ? 'Scan with AI'
                : 'Quét hóa đơn AI'}
          </button>
        </div>

        {selectedFile && (
          <p className="truncate text-xs font-semibold text-[var(--qros-ink)]">
            {selectedFile.name} ({formatFileSize(selectedFile.size)})
          </p>
        )}
      </div>

      <div className="flex items-center justify-center lg:col-span-5">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={isEn ? 'Invoice preview' : 'Xem trước hóa đơn'}
            className="max-h-40 w-full rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-white)] object-contain"
          />
        ) : (
          <div className="flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-[16px] border-2 border-dashed border-[var(--qros-line)] bg-[var(--qros-white)]/60 text-[var(--qros-muted)]">
            <ImagePlus size={24} />
            <span className="text-xs font-semibold">
              {isEn ? 'No invoice photo selected' : 'Chưa có ảnh hóa đơn'}
            </span>
          </div>
        )}
      </div>
    </div>

    {scanError && (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-[18px] border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-4 py-3 text-xs font-bold text-[var(--qros-orange)]"
      >
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <span>{scanError}</span>
      </div>
    )}

    {ocrResult && (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] border border-[var(--qros-forest)]/25 bg-[var(--qros-cream)] px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--qros-forest)] px-2.5 py-0.5 text-[11px] font-extrabold text-[var(--qros-lime)]">
            {ocrResult.aiGenerated ? 'Gemini Vision' : isEn ? 'Local Fallback' : 'Dự phòng'}
          </span>
          {ocrResult.invoiceDate && (
            <span className="font-semibold text-[var(--qros-ink)]">
              {isEn ? 'Date:' : 'Ngày:'}{' '}
              {formatDate(ocrResult.invoiceDate) || ocrResult.invoiceDate}
            </span>
          )}
          {ocrResult.totalAmount != null && Number(ocrResult.totalAmount) > 0 && (
            <span className="font-semibold text-[var(--qros-ink)]">
              {isEn ? 'Invoice Total:' : 'Tổng HĐ:'} {formatCurrency(ocrResult.totalAmount)}
            </span>
          )}
        </div>
        <span className="font-extrabold text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
          {rowsCount} {isEn ? 'line(s)' : 'dòng hàng'}
        </span>
      </div>
    )}

    {warnings.length > 0 && (
      <div className="space-y-1 rounded-[18px] border border-amber-400/50 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
        {warnings.map((warning, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>{warning}</span>
          </div>
        ))}
      </div>
    )}

    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <TextField
        label={isEn ? 'Supplier' : 'Nhà cung cấp'}
        value={header.supplierName}
        onChange={(value) => onHeaderChange({ supplierName: value })}
        placeholder={isEn ? 'Optional supplier name' : 'Tên nhà cung cấp (tùy chọn)'}
      />
      <TextField
        label={isEn ? 'Invoice Ref' : 'Số hóa đơn'}
        value={header.invoiceRef}
        onChange={(value) => onHeaderChange({ invoiceRef: value })}
        placeholder={isEn ? 'e.g. HD-0012' : 'VD: HD-0012'}
      />
      <TextField
        label={isEn ? 'Batch Note' : 'Ghi chú phiếu nhập'}
        value={header.note}
        onChange={(value) => onHeaderChange({ note: value })}
        placeholder={isEn ? 'Optional note' : 'Ghi chú chung...'}
      />
    </div>
  </>
);

export default InvoiceOcrUploadSection;
