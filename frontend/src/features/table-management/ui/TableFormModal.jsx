import React, { useState } from 'react';
import { Loader2, QrCode, RefreshCw } from 'lucide-react';
import {
  FormLabel,
  ModalActions,
  ModalHeader,
  SelectField,
  SharedModal,
  TextField,
} from '@shared/ui';
import { TABLE_STATUS, TABLE_STATUSES } from '@entities/table';
import { useTranslation } from '@shared/lib/i18n';

const TABLE_STATUS_OPTIONS = Object.entries(TABLE_STATUS).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const DEFAULT_AREA_PRESETS_VI = ['Tầng 1', 'Tầng 2', 'Sân vườn', 'VIP'];
const DEFAULT_AREA_PRESETS_EN = ['Floor 1', 'Floor 2', 'Garden', 'VIP'];

const TableFormModal = ({
  isOpen,
  onClose,
  initialData,
  existingAreas = [],
  onSubmit,
  isSubmitting,
  serverErrors = {},
  onClearServerError,
  onRegenerateQr,
  isRegeneratingQr,
}) => {
  const { isEn, copy } = useTranslation('tables');
  const [formData, setFormData] = useState(
    initialData
      ? {
          ...initialData,
          area: initialData.area || '',
        }
      : {
          id: null,
          tableNumber: '',
          capacity: 4,
          area: '',
          status: TABLE_STATUSES.AVAILABLE,
          initialStatus: TABLE_STATUSES.AVAILABLE,
          qrCodeUrl: '',
        },
  );
  const [errors, setErrors] = useState({});
  const initialStatus = initialData?.status ?? TABLE_STATUSES.AVAILABLE;
  const [isQrPreviewOpen, setIsQrPreviewOpen] = useState(false);
  const fieldErrors = {
    tableNumber: errors.tableNumber || serverErrors.tableNumber,
    capacity: errors.capacity || serverErrors.capacity,
    area: errors.area || serverErrors.area,
  };

  const areaSuggestions = React.useMemo(() => {
    const base = isEn ? DEFAULT_AREA_PRESETS_EN : DEFAULT_AREA_PRESETS_VI;
    return Array.from(new Set([...(existingAreas || []), ...base])).filter(Boolean);
  }, [existingAreas, isEn]);

  const isChanged = React.useMemo(() => {
    if (!initialData) return true;
    if (formData.tableNumber !== initialData.tableNumber) return true;
    if (formData.capacity !== initialData.capacity) return true;
    if ((formData.area || '') !== (initialData.area || '')) return true;
    if (formData.status !== initialData.status) return true;
    return false;
  }, [formData, initialData]);

  const validateForm = () => {
    const newErrors = {};
    const trimmedTableNumber = (formData.tableNumber || '').trim();
    if (!trimmedTableNumber) {
      newErrors.tableNumber = copy.tableNumberRequired;
    } else if (trimmedTableNumber.length > 10) {
      newErrors.tableNumber = copy.tableNumberMaxLength;
    }
    if (formData.capacity <= 0) {
      newErrors.capacity = 'Sức chứa phải lớn hơn 0';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({ ...formData, initialStatus });
    }
  };

  const handleRegenerateQr = async () => {
    if (!formData.id || !onRegenerateQr) return;
    const updatedTable = await onRegenerateQr(formData.id);
    if (updatedTable) {
      setFormData(updatedTable);
    }
  };

  if (!isOpen) return null;

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      closeOnBackdrop={false}
      className="max-w-md !rounded-[28px] !p-0"
      ariaLabel={formData.id ? 'Cập nhật bàn' : 'Thêm bàn'}
    >
      <ModalHeader
        title={formData.id ? 'Cập Nhật Bàn' : 'Thêm Bàn Mới'}
        subtitle="Thiết lập khu vực phục vụ"
        onClose={onClose}
        disabled={isSubmitting}
      />

      <form
        id="tableForm"
        onSubmit={handleSave}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-cream)]/60 p-5 sm:p-7"
      >
        <div>
          <TextField
            label={copy.tableNumber}
            required
            value={formData.tableNumber}
            onChange={(value) => {
              setFormData({ ...formData, tableNumber: value });
              if (errors.tableNumber) setErrors({ ...errors, tableNumber: null });
              onClearServerError?.('tableNumber');
            }}
            error={fieldErrors.tableNumber}
            placeholder="VD: 01, 02, A1..."
            maxLength={10}
            aria-describedby={!formData.id ? 'tableNumberHelp' : undefined}
            disabled={Boolean(formData.id)}
          />
          {!formData.id && (
            <p
              id="tableNumberHelp"
              className="mt-1 px-1 text-[11px] font-medium text-[var(--qros-muted)]"
            >
              {copy.tableNumberHelp}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <TextField
            label="Sức chứa"
            required
            type="number"
            min="1"
            inputClassName="text-[var(--qros-forest-ink)] font-mono"
            value={formData.capacity}
            onChange={(value) => {
              setFormData({ ...formData, capacity: parseInt(value) || 0 });
              if (errors.capacity) setErrors({ ...errors, capacity: null });
              onClearServerError?.('capacity');
            }}
            error={fieldErrors.capacity}
          />

          {formData.id && (
            <SelectField
              label="Trạng thái"
              value={formData.status}
              onChange={(value) => setFormData({ ...formData, status: value })}
              options={TABLE_STATUS_OPTIONS}
            />
          )}
        </div>

        <div className="space-y-2">
          <TextField
            label={copy.area}
            value={formData.area}
            onChange={(value) => {
              setFormData({ ...formData, area: value });
              if (errors.area) setErrors({ ...errors, area: null });
              onClearServerError?.('area');
            }}
            error={fieldErrors.area}
            placeholder={copy.areaPlaceholder}
            maxLength={50}
          />
          <div className="flex flex-wrap items-center gap-1.5 px-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
              {copy.areaSuggestions}:
            </span>
            {areaSuggestions.map((areaName) => {
              const selected = (formData.area || '').trim() === areaName;
              return (
                <button
                  key={areaName}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      area: selected ? '' : areaName,
                    })
                  }
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition ${
                    selected
                      ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                      : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-muted)] hover:border-[var(--qros-forest)]/40 hover:text-[var(--qros-ink)]'
                  }`}
                >
                  {areaName}
                </button>
              );
            })}
          </div>
        </div>

        {formData.qrCodeUrl && (
          <div className="group relative mt-2">
            <FormLabel>QR Code của bàn</FormLabel>
            <div className="flex flex-col items-center justify-center space-y-3 rounded-[22px] border-2 border-dashed border-[var(--qros-forest)]/25 bg-[var(--qros-white)] p-5 transition-all group-hover:border-[var(--qros-forest)]/50">
              <button
                type="button"
                onClick={() => setIsQrPreviewOpen(true)}
                className="cursor-zoom-in rounded-2xl border border-[var(--qros-line)] bg-white p-3 shadow-sm transition-transform duration-300 ease-out hover:z-10 hover:scale-110 hover:shadow-xl"
              >
                <img src={formData.qrCodeUrl} alt="QR" className="h-32 w-32 object-contain" />
              </button>
              <div className="flex items-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)] px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qros-forest-ink)]">
                <QrCode size={14} className="text-[var(--qros-orange)]" />
                <span>Quét để đặt món</span>
              </div>
              {formData.id && (
                <div className="flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRegenerateQr}
                    disabled={
                      isRegeneratingQr || (formData.status && formData.status !== 'AVAILABLE')
                    }
                    className="qros-admin-btn-pri inline-flex items-center gap-2 !min-h-[44px] !rounded-full !px-5 !text-xs active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                    title={
                      formData.status && formData.status !== 'AVAILABLE'
                        ? 'Chỉ có thể đổi mã QR khi bàn đang ở trạng thái Trống'
                        : ''
                    }
                  >
                    {isRegeneratingQr ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <RefreshCw size={14} />
                    )}
                    <span>{isRegeneratingQr ? 'Đang tạo...' : 'Tạo lại QR'}</span>
                  </button>
                  {formData.status && formData.status !== 'AVAILABLE' && (
                    <span className="px-2 text-center text-[11px] font-semibold text-[var(--qros-orange)]">
                      * Không thể đổi mã QR khi bàn đang có khách hoặc chưa kết thúc phiên
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </form>

      <ModalActions
        onClose={onClose}
        formId="tableForm"
        submitLabel={formData.id ? 'Lưu thay đổi' : 'Thêm bàn'}
        isSubmitting={isSubmitting}
        disabled={!isChanged}
      />
      {formData.qrCodeUrl && (
        <SharedModal
          isOpen={isQrPreviewOpen}
          onClose={() => setIsQrPreviewOpen(false)}
          closeOnBackdrop={true}
          ariaLabel="Xem trước mã QR"
          className="max-w-lg !border-0 !bg-transparent !p-0 !ring-0 !shadow-none"
          backdropClassName="bg-black/75 backdrop-blur-sm"
        >
          <img
            src={formData.qrCodeUrl}
            alt="QR"
            className="max-h-[82vh] w-full rounded-[24px] bg-white p-5 object-contain shadow-2xl"
          />
        </SharedModal>
      )}
    </SharedModal>
  );
};

export default TableFormModal;
