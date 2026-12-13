import { CheckCircle2, Loader2, QrCode, RefreshCw, XCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PayosCountdown } from '@entities/payment';

const PayosQrPanel = ({ status, data, loading, error, onCreate, onCancel, onExpire }) => (
  <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
    {(status === 'idle' || status === 'error') && (
      <>
        <button
          type="button"
          onClick={onCreate}
          disabled={loading}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-[22px] bg-[var(--qros-forest)] py-8 font-black text-[var(--qros-lime)] shadow-md transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? <Loader2 size={32} className="animate-spin" /> : <QrCode size={32} />}
          <span className="font-['Anton'] text-lg tracking-wide text-white">Tạo mã QR PayOS</span>
        </button>
        {error && <p className="text-center text-xs font-bold text-[var(--qros-orange)]">{error}</p>}
      </>
    )}

    {(status === 'waiting' || status === 'expired') && data && (
      <div className="relative space-y-4 overflow-hidden rounded-[22px] border-2 border-dashed border-[var(--qros-forest)]/30 bg-[var(--qros-white)] p-4 text-center shadow-sm sm:p-6">
        {status === 'expired' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[var(--qros-cream)]/92 p-4 text-center backdrop-blur-[2px]">
            <div className="mb-2 rounded-2xl bg-[var(--qros-orange)]/15 p-3 text-[var(--qros-orange)]">
              <XCircle size={32} />
            </div>
            <p className="font-extrabold text-[var(--qros-orange)]">Mã thanh toán đã hết hạn</p>
            <p className="mb-4 text-xs font-medium text-[var(--qros-muted)]">
              Vui lòng tạo lại mã mới để tiếp tục
            </p>
            <button
              type="button"
              onClick={onCreate}
              className="qros-admin-btn-pri mx-auto flex items-center gap-2 !min-h-[44px] !rounded-full !px-6 !text-sm active:scale-95"
            >
              <RefreshCw size={15} /> Tạo mã mới
            </button>
          </div>
        )}
        <div className="flex justify-center">
          <div className="rounded-[20px] border border-[var(--qros-line)] bg-white p-3.5 shadow-sm">
            <QRCodeSVG value={data.qrCode} size={196} level="H" includeMargin />
          </div>
        </div>
        <div className="space-y-1">
          <div className="mb-1 flex items-center justify-center gap-2">
            <PayosCountdown
              expiresAt={data.expiresAt}
              active={status === 'waiting'}
              onExpire={onExpire}
            />
          </div>
          <p className="flex items-center justify-center gap-2 text-sm font-extrabold text-[var(--qros-ink)]">
            Đang chờ thanh toán...
          </p>
          <p className="text-xs font-medium text-[var(--qros-muted)]">
            Quét mã bằng ứng dụng Ngân hàng để thanh toán
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mx-auto flex items-center justify-center gap-1 text-xs font-extrabold text-[var(--qros-orange)] transition hover:underline"
        >
          <XCircle size={14} /> Hủy giao dịch này
        </button>
      </div>
    )}

    {status === 'success' && (
      <div className="space-y-3 rounded-[22px] border border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/20 py-8 text-center animate-in zoom-in duration-500">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-sm">
          <CheckCircle2 size={44} />
        </div>
        <h4 className="font-['Anton'] text-2xl tracking-wide text-[var(--qros-forest-ink)]">
          Thanh toán thành công!
        </h4>
        <p className="text-xs font-medium text-[var(--qros-muted)]">
          Hệ thống đang chuẩn bị in hóa đơn...
        </p>
      </div>
    )}
  </div>
);

export default PayosQrPanel;
