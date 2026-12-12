import { RefreshCcw } from 'lucide-react';
import useOrderHistory from '../model/useOrderHistory.js';
import { ErrorBoundary, PaginationControls } from '@shared/ui';
import OrderDetailsModal from './OrderDetailsModal.jsx';
import OrderHistoryFilters from './history/OrderHistoryFilters.jsx';
import OrderHistoryStats from './history/OrderHistoryStats.jsx';
import OrderHistoryTable from './history/OrderHistoryTable.jsx';
import { useTranslation } from '@shared/lib/i18n';

const OrderHistoryContent = () => {
  const history = useOrderHistory();
  const { isEn } = useTranslation('orders');
  const dateGroups = history.buildDateGroups(isEn);

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Page Header Tray */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">
            {isEn ? 'Transactions & receipts' : 'Tra cứu giao dịch & hóa đơn'}
          </p>
          <h1>{isEn ? 'Order History' : 'Lịch sử đơn hàng'}</h1>
        </div>
        <button
          type="button"
          onClick={history.refreshData}
          disabled={history.loading}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-5 text-xs font-extrabold text-[var(--qros-forest)] shadow-xs transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-[0.98] disabled:opacity-50 sm:w-auto"
        >
          <RefreshCcw size={15} className={history.loading ? 'animate-spin text-[var(--qros-orange)]' : ''} />
          <span>{isEn ? 'Refresh' : 'Làm mới'}</span>
        </button>
      </section>

      {/* Date Presets, Search & Channel Toggle */}
      <OrderHistoryFilters
        searchTerm={history.searchTerm}
        channel={history.channel}
        datePreset={history.datePreset}
        customStartDate={history.customStartDate}
        customEndDate={history.customEndDate}
        onSearchTermChange={history.setSearchTerm}
        onChannelChange={history.setChannel}
        onDatePresetChange={history.setDatePreset}
        onCustomStartDateChange={history.setCustomStartDate}
        onCustomEndDateChange={history.setCustomEndDate}
      />

      {/* Unified Collected Revenue + Status Bar + Filter Chips */}
      <OrderHistoryStats
        summary={history.statusSummary}
        status={history.status}
        onStatusChange={history.setStatus}
      />

      {/* Date-Grouped Order Table / Mobile List */}
      <OrderHistoryTable
        dateGroups={dateGroups}
        visibleCount={history.orders.length}
        totalCount={history.statusSummary.totalCount}
        loading={history.loading}
        reconcilingId={history.reconcilingId}
        onSelect={history.setSelectedOrder}
        onPrint={history.printOrder}
        onReconcile={history.reconcileOrder}
      />

      {history.totalPages > 1 && (
        <PaginationControls
          currentPage={history.currentPage}
          totalPages={history.totalPages}
          totalElements={history.totalElements}
          itemLabel={isEn ? 'orders' : 'đơn hàng'}
          loading={history.loading}
          onPageChange={history.setCurrentPage}
        />
      )}

      <OrderDetailsModal
        isOpen={Boolean(history.selectedOrder)}
        onClose={() => history.setSelectedOrder(null)}
        order={history.selectedOrder}
        reconcilingId={history.reconcilingId}
        onPrint={history.printOrder}
        onReconcile={history.reconcileOrder}
      />
    </div>
  );
};

const OrderHistory = () => (
  <ErrorBoundary>
    <OrderHistoryContent />
  </ErrorBoundary>
);

export default OrderHistory;
