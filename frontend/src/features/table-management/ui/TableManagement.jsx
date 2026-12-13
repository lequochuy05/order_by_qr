import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, ChevronRight, Loader2, Plus } from 'lucide-react';
import { orderService } from '@entities/order';
import { useAuth } from '@entities/session';
import { useSettingsStore } from '@entities/settings';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { formatNumber } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { showSuccessToast } from '@shared/lib/toast.js';
import { PaginationControls } from '@shared/ui';
import { useTableActions } from '../model/useTableActions.js';
import { useTableBoard } from '../model/useTableBoard.js';
import MergeTableModal from './MergeTableModal.jsx';
import TableBoardStats from './TableBoardStats.jsx';
import TableBoardToolbar from './TableBoardToolbar.jsx';
import TableFormModal from './TableFormModal.jsx';
import TableGrid from './TableGrid.jsx';
import TableMergeBar from './TableMergeBar.jsx';
import TableQuickActionModal from './TableQuickActionModal.jsx';

const TableManager = ({ AddItemModal, OrderDetailModal, PaymentModal } = {}) => {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const { isEn, copy } = useTranslation('tables');
  const navigate = useNavigate();
  const { user } = useAuth();
  const settings = useSettingsStore((state) => state.settings);
  const userRole = user?.role || 'STAFF';
  const canManageTables = userRole === 'ADMIN' || userRole === 'MANAGER';

  const actions = useTableActions({
    boardTables: [],
    userRole,
    canManageTables,
    settings,
    isEn,
    copy,
  });

  const boardState = useTableBoard({
    userRole,
    isEn,
    copy,
    quickActionTableId: actions.quickActionTableId,
  });

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up">
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">{copy.floorPlanLabel}</p>
          <h1>{copy.title}</h1>
        </div>
        {canManageTables && (
          <button type="button" onClick={actions.openCreateForm} className="qros-admin-btn-pri">
            <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
            <span>{copy.addTable}</span>
          </button>
        )}
      </section>

      <TableBoardStats
        tableStats={boardState.tableStats}
        isEn={isEn}
        ariaLabel={copy.title}
      />

      <TableBoardToolbar
        copy={copy}
        searchQuery={boardState.searchQuery}
        onSearchChange={(val) => {
          boardState.setSearchQuery(val);
          boardState.setPage(0);
        }}
        prioritizeAttention={boardState.prioritizeAttention}
        onTogglePrioritizeAttention={() => {
          boardState.setPrioritizeAttention((prev) => !prev);
          boardState.setPage(0);
        }}
        areaTabs={boardState.areaTabs}
        effectiveAreaFilter={boardState.effectiveAreaFilter}
        onAreaChange={(nextArea) => {
          boardState.setAreaFilter(nextArea);
          boardState.setPage(0);
        }}
        filter={boardState.filter}
        onFilterChange={(nextFilter) => {
          boardState.setFilter(nextFilter);
          boardState.setPage(0);
        }}
        tableStatusFilterOptions={boardState.tableStatusFilterOptions}
        countsByStatus={boardState.tableStats.countsByStatus}
        viewMode={boardState.viewMode}
        onViewModeChange={(nextMode) => {
          boardState.setViewMode(nextMode);
          boardState.setPage(0);
        }}
        selectMode={selectMode}
        onToggleSelectMode={() => {
          setSelectMode((prev) => !prev);
          setSelectedIds([]);
        }}
      />

      <div className="space-y-4">
        {boardState.serviceRequestStats.totalOpen > 0 && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[22px] border px-4 py-3 text-xs font-bold shadow-xs ${
              boardState.serviceRequestStats.totalOverdue > 0
                ? 'border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)]'
                : 'border-[var(--qros-forest)]/25 bg-[var(--qros-lime)]/25 text-[var(--qros-forest-ink)]'
            }`}
          >
            <div className="flex items-center gap-2">
              <BellRing size={16} className="shrink-0 animate-bounce" />
              <span>
                {copy.openServiceRequests}: {boardState.serviceRequestStats.totalOpen}
                {boardState.serviceRequestStats.totalOverdue > 0
                  ? ` (${boardState.serviceRequestStats.totalOverdue} ${copy.overdueLabel})`
                  : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/service-requests')}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-1.5 text-xs font-extrabold text-[var(--qros-forest-ink)] shadow-xs transition hover:bg-[var(--qros-cream)]"
            >
              <span>{copy.viewServiceQueue}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}

        {boardState.loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
          </div>
        ) : (
          <>
            {boardState.hasActiveFilter && boardState.pagination.totalItems === 0 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={boardState.resetFilters}
                  className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 py-1.5 text-xs font-extrabold text-[var(--qros-orange)] transition hover:border-[var(--qros-orange)]/40"
                >
                  {copy.clearFilter}
                </button>
              </div>
            )}

            <TableGrid
              tables={boardState.pagination.items}
              orders={boardState.orders}
              nowMs={boardState.serviceNowMs}
              viewMode={boardState.viewMode}
              onAction={actions.handleAction}
              userRole={userRole}
              onSelectCompactTable={({ table }) => actions.setQuickActionTableId(table.id)}
              serviceRequestsByTable={boardState.serviceRequestStats.byTable}
              emptyMessage={copy.noTablesFound}
              onOpenServiceRequests={(tableId) =>
                navigate(`/admin/service-requests?tableId=${tableId}`)
              }
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelect={(table) =>
                setSelectedIds((prev) =>
                  prev.includes(table.id) ? prev.filter((id) => id !== table.id) : [...prev, table.id],
                )
              }
            />

            {boardState.pagination.totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-2 pt-2 sm:flex-row">
                <p className="text-xs font-bold text-[var(--qros-muted)]">
                  {copy.showingRange}{' '}
                  <span className="font-mono font-black text-[var(--qros-ink)]">
                    {formatNumber(boardState.pagination.startItem)}–
                    {formatNumber(boardState.pagination.endItem)}
                  </span>{' '}
                  / {formatNumber(boardState.pagination.totalItems)} {copy.tableUnit}
                </p>
                <PaginationControls
                  currentPage={boardState.pagination.currentPage}
                  totalPages={boardState.pagination.totalPages}
                  totalElements={boardState.pagination.totalItems}
                  itemLabel={copy.tableUnit}
                  onPageChange={boardState.setPage}
                />
              </div>
            )}
          </>
        )}
      </div>

      {selectMode && (
        <TableMergeBar
          count={selectedIds.length}
          onCancel={() => {
            setSelectMode(false);
            setSelectedIds([]);
          }}
          onMerge={() => {
            const picked = boardState.tables.filter((t) => selectedIds.includes(t.id));
            if (picked.length < 2) return;
            actions.setMergeModal({
              open: true,
              table: { ...picked[0], memberTableIds: picked.map((t) => t.id) },
            });
            setSelectMode(false);
            setSelectedIds([]);
          }}
        />
      )}

      <TableFormModal
        key={actions.formModal.open ? actions.formModal.data?.id || 'new' : 'form-closed'}
        isOpen={actions.formModal.open}
        onClose={() => {
          actions.setFormErrors({});
          actions.setFormModal({ open: false, data: null });
        }}
        initialData={actions.formModal.data}
        existingAreas={boardState.existingAreas}
        onSubmit={actions.handleSaveTable}
        isSubmitting={actions.isSubmitting}
        serverErrors={actions.formErrors}
        onClearServerError={(field) =>
          actions.setFormErrors((current) => ({ ...current, [field]: null }))
        }
        onRegenerateQr={(id) => actions.handleRegenerateQr(id, boardState.board?.tables)}
        isRegeneratingQr={actions.isRegeneratingQr}
      />

      <TableQuickActionModal
        isOpen={Boolean(boardState.quickActionTable)}
        onClose={() => actions.setQuickActionTableId(null)}
        table={boardState.quickActionTable}
        order={boardState.quickActionOrder}
        nowMs={boardState.serviceNowMs}
        userRole={userRole}
        serviceRequestSummary={boardState.quickActionServiceSummary}
        onAction={actions.handleAction}
        onOpenServiceRequests={(tableId) => navigate(`/admin/service-requests?tableId=${tableId}`)}
      />

      <AddItemModal
        key={actions.addItemModal.open ? actions.addItemModal.table?.id || 'new' : 'add-item-closed'}
        isOpen={actions.addItemModal.open}
        onClose={() => actions.setAddItemModal({ open: false, table: null })}
        table={actions.addItemModal.table}
        onSubmit={actions.handleSubmitItems}
        isSubmitting={actions.isSubmitting}
      />

      <OrderDetailModal
        key={
          actions.detailModal.open
            ? actions.detailModal.order?.id || actions.detailModal.table?.id || 'new'
            : 'detail-closed'
        }
        isOpen={actions.detailModal.open}
        onClose={() => actions.setDetailModal({ open: false, table: null, order: null })}
        table={actions.detailModal.table}
        order={actions.detailModal.order}
        onOrderUpdate={async ({ reloadOrder = true } = {}) => {
          if (reloadOrder && actions.detailModal.table?.id) {
            const res = await orderService.getCurrentOrder(actions.detailModal.table.id, {
              force: true,
            });
            actions.setDetailModal((prev) => ({ ...prev, order: res }));
          }
          await queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
        }}
      />

      <PaymentModal
        key={
          actions.payModal.open
            ? actions.payModal.order?.id || actions.payModal.table?.id || 'new'
            : 'pay-closed'
        }
        isOpen={actions.payModal.open}
        onClose={() => actions.setPayModal({ open: false, table: null, order: null })}
        table={actions.payModal.table}
        order={actions.payModal.order}
        currentUser={user}
        onPaymentSuccess={() => {
          showSuccessToast(copy.paymentSuccess);
          queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
        }}
      />

      <MergeTableModal
        key={actions.mergeModal.open ? actions.mergeModal.table?.id || 'new' : 'merge-closed'}
        isOpen={actions.mergeModal.open}
        onClose={() => actions.setMergeModal({ open: false, table: null })}
        tables={boardState.tables}
        initialTable={actions.mergeModal.table}
        onSubmit={actions.handleMergeTables}
        isSubmitting={actions.isSubmitting}
      />
    </div>
  );
};

export default TableManager;
