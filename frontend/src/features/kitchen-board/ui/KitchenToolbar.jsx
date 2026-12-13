import { Ban, Layers, LayoutGrid, RefreshCw, Sun, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from '@shared/lib/i18n';

const KitchenToolbar = ({
  wakeLock,
  soundEnabled,
  onToggleSound,
  refreshing,
  onRefresh,
  onOpenQuick86,
  viewMode = 'kanban',
  onViewModeChange,
  batchCount = 0,
}) => {
  const { isEn } = useTranslation('kitchen');

  return (
    <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:w-auto lg:justify-end">
      {onViewModeChange && (
        <div
          className="qros-admin-seg !grid w-full grid-cols-2 !p-1 sm:!inline-flex sm:w-auto"
          role="group"
          aria-label={isEn ? 'View mode' : 'Chế độ hiển thị'}
        >
          <button
            type="button"
            onClick={() => onViewModeChange('kanban')}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap !min-h-[36px] !px-2.5 sm:!px-3.5 text-xs ${
              viewMode === 'kanban' ? 'on' : ''
            }`}
          >
            <LayoutGrid size={14} className="shrink-0" />
            <span>{isEn ? 'By Progress' : 'Theo tiến độ'}</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('batch')}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap !min-h-[36px] !px-2.5 sm:!px-3.5 text-xs ${
              viewMode === 'batch' ? 'on' : ''
            }`}
          >
            <Layers size={14} className="shrink-0" />
            <span>{isEn ? 'Batch Cooking' : 'Gom món nấu'}</span>
            {batchCount > 0 && (
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-black leading-none ${
                  viewMode === 'batch'
                    ? 'bg-[var(--qros-lime)] text-[var(--qros-forest)]'
                    : 'bg-[var(--qros-orange)] text-white'
                }`}
              >
                {batchCount}
              </span>
            )}
          </button>
        </div>
      )}

      <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:flex-nowrap sm:justify-end">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-initial sm:flex-nowrap">
          <button
            type="button"
            onClick={wakeLock.requestWakeLock}
            disabled={!wakeLock.isSupported}
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border text-xs font-extrabold transition ${
              wakeLock.isActive ? 'w-10 px-0' : 'px-3.5'
            } ${
              wakeLock.isActive
                ? 'border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] text-[var(--qros-lime)]'
                : wakeLock.isSupported
                  ? 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-forest)] hover:border-[var(--qros-forest)]/40 dark:text-[var(--qros-lime)]'
                  : 'cursor-not-allowed border-[var(--qros-line)] bg-[var(--qros-cream)]/60 text-[var(--qros-muted)] opacity-60'
            }`}
            title={
              wakeLock.isSupported
                ? isEn
                  ? 'Keep kitchen screen awake'
                  : 'Giữ màn hình bếp không tự tắt'
                : isEn
                  ? 'Screen Wake Lock not supported'
                  : 'Thiết bị này không hỗ trợ Screen Wake Lock'
            }
          >
            <Sun size={16} className={wakeLock.isActive ? 'animate-pulse' : ''} />
            {wakeLock.isActive
              ? ''
              : wakeLock.isSupported
                ? isEn
                  ? 'Keep awake'
                  : 'Bật giữ màn hình'
                : isEn
                  ? 'No Wake Lock'
                  : 'Không hỗ trợ'}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={isEn ? 'Toggle sound notification' : 'Bật hoặc tắt âm thanh thông báo'}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
              soundEnabled
                ? 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] dark:text-[var(--qros-lime)]'
                : 'border-[var(--qros-line)] bg-[var(--qros-cream)]/70 text-[var(--qros-muted)] hover:text-[var(--qros-ink)]'
            }`}
            title={isEn ? 'Toggle sound notification' : 'Bật hoặc tắt âm thanh thông báo'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {onOpenQuick86 && (
            <button
              type="button"
              onClick={onOpenQuick86}
              className="inline-flex h-10 min-w-0 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)]/35 bg-[var(--qros-orange)]/10 px-3.5 text-xs font-extrabold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/15 active:scale-95 sm:px-4"
              title={
                isEn
                  ? 'Quickly toggle out-of-stock dishes and combos'
                  : 'Khóa nhanh các món hoặc combo đã hết hàng'
              }
            >
              <Ban size={15} className="shrink-0" />
              <span className="whitespace-nowrap">{isEn ? 'Out of Stock' : 'Báo hết món'}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          aria-label={isEn ? 'Refresh' : 'Làm mới'}
          title={isEn ? 'Refresh' : 'Làm mới'}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-forest)] shadow-xs transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-95 disabled:opacity-50 dark:text-[var(--qros-lime)]"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </div>
    </div>
  );
};

export default KitchenToolbar;
