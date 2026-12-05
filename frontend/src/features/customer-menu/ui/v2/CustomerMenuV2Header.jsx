import { BellRing, Moon, Sun } from 'lucide-react';
import { formatOrderSource } from '@shared/lib';
import qrosLogoV2 from './qros-logo-v2.png';

const parseWeatherParts = (weatherLine) => {
  if (!weatherLine) return null;
  const [rawTemp, ...rest] = String(weatherLine).split('·');
  const temp = rawTemp.replace(/[^\d°C.-]/g, '').trim() || rawTemp.trim();
  const condition = rest.join('·').trim();
  return { temp, condition };
};

const CustomerMenuV2Header = ({
  restaurantSettings,
  tableNumber,
  isDarkMode = false,
  onToggleDarkMode,
  wsConnected,
  weatherLine,
  loadingWeather,
  onCallStaff,
  openServiceRequestCount = 0,
  canCallStaff = true,
}) => {
  const weatherParts = parseWeatherParts(weatherLine);
  const hasTable = Boolean(tableNumber);
  const tableCodeText = hasTable
    ? formatOrderSource(tableNumber, { includePrefix: false })
    : 'Chưa gán';

  return (
    <header
      className="relative z-[2] overflow-hidden rounded-b-[32px] bg-[#17482A] pb-[17px] text-white"
      style={{ paddingTop: 'calc(21px + var(--safe-area-inset-top))' }}
    >
      {/* Decorative translucent & dashed rings */}
      <div
        className="pointer-events-none absolute -right-[22px] -top-[28px] h-[112px] w-[112px] rounded-full bg-white/[0.06]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-[8px] -top-[42px] h-[138px] w-[138px] rounded-full border border-dashed border-[#C3D62F]/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-[68px] -left-[34px] h-[136px] w-[136px] rounded-full bg-white/[0.05]"
        aria-hidden="true"
      />

      {/* Top row: Logo (x16 y21, 66x66), Greeting + Name (x91), Dark Mode + Call Staff (60x60 right 24) */}
      <div className="relative z-10 flex items-start justify-between gap-[8px] pl-[16px] pr-[24px]">
        <div className="flex min-w-0 flex-1 items-center gap-[9px]">
          <div className="flex h-[66px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border-[3px] border-[#C3D62F] bg-[#FBF5E6] p-[3px]">
            <img
              src={qrosLogoV2}
              alt={restaurantSettings?.restaurantName || 'QROS'}
              className="h-full w-full scale-[1.15] rounded-[13px] object-contain"
            />
          </div>

          <div className="min-w-0 flex-1 pt-[1px]">
            <p className="qros-v2-script truncate text-[20px] leading-[1.15] text-[#C3D62F]">
              Xin chào, mời bạn ghé
            </p>
            <h1 className="qros-v2-condensed mt-[2px] truncate text-[30px] uppercase leading-[1.02] text-white">
              {restaurantSettings?.restaurantName || 'QROS'}
            </h1>
          </div>
        </div>

        <div className="mt-[3px] flex shrink-0 items-start gap-[8px]">
          {onToggleDarkMode && (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={isDarkMode ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ đêm'}
              title={isDarkMode ? 'Chế độ sáng' : 'Chế độ đêm'}
              className="relative flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-[#FBF5E6] transition-transform active:scale-95 before:absolute before:-inset-[8px] before:content-['']"
            >
              {isDarkMode ? <Sun size={14} strokeWidth={2.2} /> : <Moon size={14} strokeWidth={2.2} />}
            </button>
          )}

          {onCallStaff && (
            <button
              type="button"
              onClick={onCallStaff}
              disabled={!canCallStaff}
              aria-label="Gọi nhân viên hỗ trợ"
              className="relative flex h-[60px] w-[60px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[4px] rounded-[18px] bg-[#C4471A] text-white shadow-sm transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BellRing
                size={21}
                strokeWidth={2.2}
                className={openServiceRequestCount > 0 ? 'animate-bounce' : ''}
              />
              <span className="text-[11px] font-semibold leading-none">Gọi NV</span>
              {openServiceRequestCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#C3D62F] px-1 text-[10px] font-bold text-[#17482A]">
                  {openServiceRequestCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Info card: x18-366, y100-156, bg cream, rounded 18 */}
      <div className="qros-v2-info-card relative z-10 ml-[18px] mr-[24px] mt-[13px] flex h-[56px] items-center justify-between gap-2 rounded-[18px] bg-[#FBF5E6] px-[8px]">
        <div className="flex min-w-0 items-center gap-[10px]">
          <div className="flex h-[40px] min-w-[76px] shrink-0 items-center justify-center gap-[5px] rounded-[12px] bg-[#C3D62F] px-2.5 text-[#17482A]">
            {hasTable ? (
              <>
                <span className="text-[12px] font-semibold leading-none">Bàn</span>
                <span className="qros-v2-condensed text-[28px] leading-none">{tableCodeText}</span>
              </>
            ) : (
              <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                {tableCodeText}
              </span>
            )}
          </div>

          <div className="min-w-0">
            {loadingWeather ? (
              <div className="space-y-1.5">
                <div className="h-[13px] w-12 animate-pulse rounded bg-[#E4E3C4]" />
                <div className="h-[11px] w-20 animate-pulse rounded bg-[#E4E3C4]" />
              </div>
            ) : weatherParts ? (
              <>
                <p className="qros-v2-info-temp truncate text-[13px] font-bold leading-[1.2] text-[#1C2A1B]">
                  {weatherParts.temp}
                </p>
                <p className="qros-v2-info-cond truncate text-[12px] font-medium leading-[1.25] text-[#55624F]">
                  {weatherParts.condition || 'Thời tiết tại quán'}
                </p>
              </>
            ) : (
              <>
                <p className="qros-v2-info-temp truncate text-[13px] font-bold leading-[1.2] text-[#1C2A1B]">
                  Hôm nay
                </p>
                <p className="qros-v2-info-cond truncate text-[12px] font-medium leading-[1.25] text-[#55624F]">
                  Mời bạn gọi món
                </p>
              </>
            )}
          </div>
        </div>

        <div className="qros-v2-status-pill flex shrink-0 items-center gap-[6px] rounded-full bg-white px-[11px] py-[7px] text-[#1C2A1B] shadow-[0_1px_2px_rgba(23,72,42,0.06)]">
          <span
            className={`h-[8px] w-[8px] rounded-full ${
              wsConnected ? 'bg-[#22C55E]' : 'bg-rose-500'
            }`}
            aria-hidden="true"
          />
          <span className="text-[12px] font-semibold leading-none whitespace-nowrap">
            {wsConnected ? 'Trực tuyến' : 'Ngoại tuyến'}
          </span>
        </div>
      </div>
    </header>
  );
};

export default CustomerMenuV2Header;
