import { QrCode } from 'lucide-react';

const AdminQrScanOverlay = ({
  isOpen,
  onClose,
  isEn,
  showTableMapButton,
  onOpenTableMap,
}) => (
  <div className={`qros-qr-overlay ${isOpen ? 'open' : ''}`} role="dialog" aria-modal={isOpen}>
    <div className="qros-qr-vf" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <b />
    </div>
    <p className="qros-admin-head m-0 text-[32px] text-white">
      {isEn ? 'Scan table QR code' : 'Quét mã QR bàn'}
    </p>
    <p className="qros-admin-script m-0 text-[20px] text-[var(--qros-lime)]">
      {isEn ? 'Align QR inside frame or open Table Map' : 'Đưa mã vào khung để mở bàn'}
    </p>
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      {showTableMapButton && (
        <button type="button" onClick={onOpenTableMap} className="qros-admin-btn">
          <QrCode size={16} />
          <span>{isEn ? 'Open Table Map' : 'Mở sơ đồ bàn'}</span>
        </button>
      )}
      <button type="button" onClick={onClose} className="qros-admin-btn-pri">
        {isEn ? 'Close' : 'Đóng'}
      </button>
    </div>
  </div>
);

export default AdminQrScanOverlay;
