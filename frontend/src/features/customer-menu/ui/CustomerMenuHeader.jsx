import { BellRing, Moon, Sun } from 'lucide-react';
import { formatOrderSource } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import qrosLogo from '@shared/assets/qros-logo.png';

const parseWeatherParts = (weatherLine) => {
  if (!weatherLine) return null;
  const [rawTemp, ...rest] = String(weatherLine).split('·');
  const temp = rawTemp.replace(/[^\d°C.-]/g, '').trim() || rawTemp.trim();
  const condition = rest.join('·').trim();
  return { temp, condition };
};

const CustomerMenuHeader = ({
  restaurantSettings,
  tableNumber,
  isDarkMode = false,
  onToggleDarkMode,
  language = 'vi',
  onToggleLanguage,
  wsConnected,
  weatherLine,
  loadingWeather,
  onCallStaff,
  openServiceRequestCount = 0,
  canCallStaff = true,
}) => {
  const { t } = useTranslation('customerMenu');
  const weatherParts = parseWeatherParts(weatherLine);
  const hasTable = Boolean(tableNumber);
  const tableCodeText = hasTable
    ? formatOrderSource(tableNumber, { includePrefix: false })
    : t('unassigned');

  return (
    <header
      className="relative z-[2] overflow-hidden rounded-b-[32px] bg-[var(--qros-forest)] pb-[17px] text-white"
      style={{ paddingTop: 'calc(21px + var(--safe-area-inset-top))' }}
    >
      {/* Decorative translucent & dashed rings */}
      <div
        className="pointer-events-none absolute -right-[22px] -top-[28px] h-[112px] w-[112px] rounded-full bg-white/[0.06]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-[8px] -top-[42px] h-[138px] w-[138px] rounded-full border border-dashed border-[var(--qros-lime)]/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-[68px] -left-[34px] h-[136px] w-[136px] rounded-full bg-white/[0.05]"
        aria-hidden="true"
      />

      {/* Top row: Logo (x16 y21, 66x66), Greeting + Name (x91), Language + Dark Mode + Call Staff */}
      <div className="relative z-10 flex items-start justify-between gap-[8px] pl-[16px] pr-[24px]">
        <div className="flex min-w-0 flex-1 items-center gap-[9px]">
          <div className="flex h-[66px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border-[3px] border-[var(--qros-lime)] bg-[var(--qros-cream-fixed)] p-[3px]">
            <img
              src={qrosLogo}
              alt={restaurantSettings?.restaurantName || 'QROS'}
              className="h-full w-full scale-[1.15] rounded-[13px] object-contain"
            />
          </div>

          <div className="min-w-0 flex-1 pt-[1px]">
            <p className="qros-menu-lobster truncate text-[20px] leading-[1.15] text-[var(--qros-lime)]">
              {t('greeting')}
            </p>
            <h1 className="qros-menu-condensed mt-[2px] truncate text-[30px] uppercase leading-[1.02] text-white">
              {restaurantSettings?.restaurantName || 'QROS'}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-[8px]">
          {(onToggleDarkMode || onToggleLanguage) && (
            <div className="flex flex-col items-center gap-[4px]">
              {onToggleDarkMode && (
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  aria-label={isDarkMode ? t('lightModeLabel') : t('darkModeLabel')}
                  title={isDarkMode ? t('lightModeLabel') : t('darkModeLabel')}
                  className="relative flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-[#FBF5E6] transition-transform active:scale-95 before:absolute before:-inset-[8px] before:content-['']"
                >
                  {isDarkMode ? (
                    <Sun size={14} strokeWidth={2.2} />
                  ) : (
                    <Moon size={14} strokeWidth={2.2} />
                  )}
                </button>
              )}

              {onToggleLanguage && (
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  aria-label={t('switchLanguageLabel')}
                  title={t('switchLanguageLabel')}
                  data-testid="language-toggle-btn"
                  className="relative flex h-[28px] w-[28px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-[10px] font-bold uppercase tracking-wider text-[#FBF5E6] transition-transform active:scale-95 before:absolute before:-inset-[8px] before:content-['']"
                >
                  {language === 'en' ? 'EN' : 'VI'}
                </button>
              )}
            </div>
          )}

          {onCallStaff && (
            <button
              type="button"
              onClick={onCallStaff}
              disabled={!canCallStaff}
              aria-label={t('callStaffLabel')}
              className="relative flex h-[60px] w-[60px] shrink-0 cursor-pointer flex-col items-center justify-center gap-[4px] rounded-[18px] bg-[var(--qros-orange)] text-white shadow-sm transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <BellRing
                size={21}
                strokeWidth={2.2}
                className={openServiceRequestCount > 0 ? 'animate-bounce' : ''}
              />
              <span className="text-[11px] font-semibold leading-none">{t('callStaff')}</span>
              {openServiceRequestCount > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--qros-lime)] px-1 text-[10px] font-bold text-[var(--qros-forest)]">
                  {openServiceRequestCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Info card: x18-366, y100-156, bg cream, rounded 18 */}
      <div className="qros-menu-info-card relative z-10 ml-[18px] mr-[24px] mt-[13px] flex h-[56px] items-center justify-between gap-2 rounded-[18px] bg-[var(--qros-cream)] px-[8px]">
        <div className="flex min-w-0 items-center gap-[10px]">
          <div className="flex h-[40px] min-w-[76px] shrink-0 items-center justify-center gap-[5px] rounded-[12px] bg-[var(--qros-lime)] px-2.5 text-[var(--qros-forest)]">
            {hasTable ? (
              <>
                <span className="text-[12px] font-semibold leading-none">{t('tablePrefix')}</span>
                <span className="qros-menu-condensed text-[28px] leading-none">{tableCodeText}</span>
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
                <div className="h-[13px] w-12 animate-pulse rounded bg-[var(--qros-skeleton-bg)]" />
                <div className="h-[11px] w-20 animate-pulse rounded bg-[var(--qros-skeleton-bg)]" />
              </div>
            ) : weatherParts ? (
              <>
                <p className="qros-menu-info-temp truncate text-[13px] font-bold leading-[1.2] text-[var(--qros-ink)]">
                  {weatherParts.temp}
                </p>
                <p className="qros-menu-info-cond truncate text-[12px] font-medium leading-[1.25] text-[var(--qros-muted)]">
                  {weatherParts.condition || t('weatherAtRestaurant')}
                </p>
              </>
            ) : (
              <>
                <p className="qros-menu-info-temp truncate text-[13px] font-bold leading-[1.2] text-[var(--qros-ink)]">
                  {t('weatherFallbackTitle')}
                </p>
                <p className="qros-menu-info-cond truncate text-[12px] font-medium leading-[1.25] text-[var(--qros-muted)]">
                  {t('weatherFallbackSubtitle')}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="qros-menu-status-pill flex shrink-0 items-center gap-[6px] rounded-full bg-[var(--qros-white)] px-[11px] py-[7px] text-[var(--qros-ink)] shadow-[0_1px_2px_rgba(23,72,42,0.06)]">
          <span
            className={`h-[8px] w-[8px] rounded-full ${
              wsConnected ? 'bg-[var(--qros-status-online)]' : 'bg-rose-500'
            }`}
            aria-hidden="true"
          />
          <span className="text-[12px] font-semibold leading-none whitespace-nowrap">
            {wsConnected ? t('online') : t('offline')}
          </span>
        </div>
      </div>
    </header>
  );
};

export default CustomerMenuHeader;
