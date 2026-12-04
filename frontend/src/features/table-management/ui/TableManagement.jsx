import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, ChevronRight, Loader2 } from 'lucide-react';
import { useStatusModal } from '@shared/hooks/useStatusModal.js';
import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useAuth } from '@entities/session';

import { orderService } from '@entities/order';
import { isServiceRequestOverdue, useServiceRequestsQueueQuery } from '@entities/service-request';

import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { tableOrderCatalogService } from '@entities/public-menu';
import {
  useCreateTableMutation,
  useUpdateTableMutation,
  useUpdateTableStatusMutation,
  useDeleteTableMutation,
  useRegenerateQrMutation,
  useMergeTablesMutation,
  useCloseEmptySessionMutation,
  useTableBoardQuery,
} from '@entities/table';
import { useSettingsStore } from '@entities/settings';

import ManagementHeader from '@shared/ui/ManagementHeader.jsx';
import TableFormModal from './TableFormModal.jsx';
import TableGrid from './TableGrid.jsx';
import MergeTableModal from './MergeTableModal.jsx';
import { ORDER_STATUSES } from '@entities/order';
import { TABLE_STATUS, TABLE_STATUS_EN } from '@entities/table';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { useTranslation } from '@shared/lib/i18n';

const TableManager = ({ AddItemModal, OrderDetailModal, PaymentModal } = {}) => {
  const { isEn, copy } = useTranslation('tables');
  const navigate = useNavigate();
  const [filter, setFilter] = useState('ALL');

  const tableStatusFilterOptions = React.useMemo(() => {
    return Object.entries(TABLE_STATUS).map(([id, meta]) => ({
      id,
      name: isEn ? TABLE_STATUS_EN[id]?.label || meta.label : meta.label,
    }));
  }, [isEn]);

  // Modal States
  const [formModal, setFormModal] = useState({ open: false, data: null });
  const [detailModal, setDetailModal] = useState({ open: false, table: null, order: null });
  const [addItemModal, setAddItemModal] = useState({ open: false, table: null });
  const [payModal, setPayModal] = useState({ open: false, table: null, order: null });
  const [mergeModal, setMergeModal] = useState({ open: false, table: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegeneratingQr, setIsRegeneratingQr] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deletingId, setDeletingId] = useState(null);

  const { showError } = useStatusModal();
  const { confirm } = useConfirmModal();

  const { user } = useAuth();
  const settings = useSettingsStore((state) => state.settings);
  const userRole = user?.role || 'STAFF';
  const canManageTables = userRole === 'ADMIN' || userRole === 'MANAGER';

  const checkPermission = () => {
    if (!canManageTables) {
      showError(
        isEn
          ? 'You do not have permission to perform this action!'
          : 'Bạn không có quyền thực hiện chức năng này!',
      );
      return false;
    }
    return true;
  };

  const { data: board, isLoading: loading } = useTableBoardQuery();
  const canSeeServiceRequests = ['ADMIN', 'MANAGER', 'CASHIER', 'STAFF'].includes(userRole);
  const { data: openServiceRequests } = useServiceRequestsQueueQuery(
    { status: 'OPEN', mineOnly: false, tableId: null },
    { enabled: canSeeServiceRequests },
  );
  const [serviceNowMs, setServiceNowMs] = useState(() => Date.now());

  // Shared 15s clock tick used by both service-request SLA indicators and all TableCard timers.
  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setServiceNowMs(Date.now());
    }, 15 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const serviceRequestStats = React.useMemo(() => {
    const byTable = {};
    const list = Array.isArray(openServiceRequests) ? openServiceRequests : [];
    let totalOverdue = 0;

    list.forEach((req) => {
      if (!req?.tableId) return;
      const key = String(req.tableId);
      if (!byTable[key]) {
        byTable[key] = { openCount: 0, pendingCount: 0, hasOverdue: false };
      }
      byTable[key].openCount += 1;
      if (req.status === 'PENDING') byTable[key].pendingCount += 1;
      if (isServiceRequestOverdue(req, serviceNowMs)) {
        byTable[key].hasOverdue = true;
        totalOverdue += 1;
      }
    });

    return {
      byTable,
      totalOpen: list.length,
      totalOverdue,
    };
  }, [openServiceRequests, serviceNowMs]);

  React.useEffect(() => {
    if (loading) return undefined;
    const timeout = window.setTimeout(() => {
      tableOrderCatalogService.getCatalog().catch(() => {});
    }, 800);
    return () => window.clearTimeout(timeout);
  }, [loading]);

  const tables = React.useMemo(() => {
    const tableData = Array.isArray(board?.tables) ? board.tables : [];
    return [...tableData].sort((a, b) =>
      String(a.tableNumber).localeCompare(String(b.tableNumber), undefined, { numeric: true }),
    );
  }, [board?.tables]);

  const orders = React.useMemo(() => {
    const activeOrders = Array.isArray(board?.activeOrders) ? board.activeOrders : [];
    const newOrdersMap = {};
    activeOrders.forEach((ord) => {
      if (ord.tableId && !newOrdersMap[ord.tableId]) {
        newOrdersMap[ord.tableId] = {
          id: ord.id,
          status: ord.status,
          paymentStatus: ord.paymentStatus,
          finalAmount: ord.finalAmount,
          createdAt: ord.createdAt,
          table: {
            id: ord.tableId,
            tableNumber: ord.tableNumber,
          },
        };
      }
    });
    return newOrdersMap;
  }, [board?.activeOrders]);

  const createMutation = useCreateTableMutation();
  const updateMutation = useUpdateTableMutation();
  const updateStatusMutation = useUpdateTableStatusMutation();
  const deleteMutation = useDeleteTableMutation();
  const regenerateQrMutation = useRegenerateQrMutation();
  const mergeMutation = useMergeTablesMutation();
  const closeEmptySessionMutation = useCloseEmptySessionMutation();

  // 3. Handlers
  const handleAction = async ({ type, table, order }) => {
    switch (type) {
      case 'ADD_ITEM':
        setAddItemModal({ open: true, table });
        break;
      case 'DETAIL': {
        const fullOrder = order?.id ? await orderService.getCurrentOrder(table.id) : null;
        setDetailModal({ open: true, table, order: fullOrder || null });
        break;
      }
      case 'PAY':
        if (userRole === 'STAFF') {
          showError(
            isEn
              ? 'Staff is not authorized to process payment'
              : 'Nhân viên không có quyền thực hiện thanh toán',
          );
          break;
        }
        try {
          if (!order) {
            showError(
              isEn
                ? 'No active order found for this table'
                : 'Không tìm thấy đơn đang hoạt động của bàn này',
            );
            queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
            break;
          }
          if (order.paymentStatus === 'PAID') {
            showError(
              isEn ? 'This order has already been paid' : 'Đơn hàng này đã được thanh toán',
            );
            break;
          }
          if (
            order.status !== ORDER_STATUSES.AWAITING_PAYMENT &&
            !settings.allowSettlementWithUnfinishedItems
          ) {
            showError(
              isEn
                ? 'Please finish preparation before payment'
                : 'Vui lòng hoàn thành các món trước khi thanh toán',
            );
            break;
          }
          const fullOrder = await orderService.getOrderById(order.id);
          setPayModal({ open: true, table, order: fullOrder || order });
        } catch (error) {
          showError(error);
        }
        break;
      case 'CLOSE_EMPTY':
        if (table?.sessionId) {
          const confirmed = await confirm(
            isEn ? 'Release empty table?' : 'Trả bàn trống?',
            isEn
              ? `Close the active session for ${table.displayName || `Table ${table.tableNumber}`} and mark it available?`
              : `Đóng phiên hiện tại của ${table.displayName || `Bàn ${table.tableNumber}`} và chuyển bàn về trạng thái trống?`,
          );
          if (!confirmed) break;
          try {
            await closeEmptySessionMutation.mutateAsync(table.sessionId);
            showSuccessToast(isEn ? 'Empty table released' : 'Đã trả bàn trống thành công');
          } catch (error) {
            showErrorToast(error);
          }
        }
        break;
      case 'MERGE':
        setMergeModal({ open: true, table });
        break;
      case 'EDIT':
        if (checkPermission()) {
          setFormErrors({});
          setFormModal({ open: true, data: table });
        }
        break;
      case 'DELETE':
        if (checkPermission()) handleDeleteTable(table.id);
        break;
      default:
        break;
    }
  };

  const handleSaveTable = async (data) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (data.id) {
        const { status, initialStatus, ...tableData } = data;
        const updatedTable = await updateMutation.mutateAsync({ id: data.id, data: tableData });
        if (status && status !== initialStatus) {
          await updateStatusMutation.mutateAsync({
            id: data.id,
            status,
            version: updatedTable?.version ?? data.version,
          });
        }
      } else {
        await createMutation.mutateAsync(data);
      }
      showSuccessToast(
        data.id
          ? isEn
            ? 'Table updated successfully'
            : 'Cập nhật bàn thành công'
          : isEn
            ? 'Table created successfully'
            : 'Thêm bàn thành công',
      );
      setFormErrors({});
      setFormModal({ open: false, data: null });
    } catch (e) {
      const errorMsg = e.message || '';
      if (e?.code === 'TABLE_NUMBER_EXISTS' || errorMsg.includes('Table number already exists')) {
        setFormErrors({
          tableNumber: isEn ? 'This table number already exists' : 'Số bàn này đã tồn tại',
        });
      } else {
        showErrorToast(e);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTable = async (id) => {
    if (deletingId) return;
    const confirmed = await confirm(copy.deleteTable, copy.deleteTableConfirm);
    if (!confirmed) return;
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
      showSuccessToast(copy.deleteTableSuccess);
    } catch (e) {
      showErrorToast(e);
    } finally {
      setDeletingId(null);
    }
  };

  const handleRegenerateQr = async (id) => {
    if (isRegeneratingQr) return null;
    const targetTable = board?.tables?.find((t) => t.id === id);
    if (targetTable && targetTable.status !== 'AVAILABLE') {
      showErrorToast(
        new Error(
          isEn
            ? 'Cannot regenerate QR while table is occupied or active.'
            : 'Không thể tạo lại mã QR khi bàn đang có khách hoặc đang trong ca phục vụ.',
        ),
      );
      return null;
    }

    const confirmed = await confirm(
      copy.regenerateQr,
      isEn
        ? 'The old QR code for this table will no longer work. Are you sure you want to generate a new QR code?'
        : 'Mã QR cũ của bàn này sẽ không còn dùng được. Bạn có chắc chắn muốn xóa QR cũ và tạo mã QR mới?',
    );
    if (!confirmed) return null;

    setIsRegeneratingQr(true);
    try {
      const updatedTable = await regenerateQrMutation.mutateAsync(id);
      showSuccessToast(isEn ? 'New QR code generated' : 'Đã tạo lại mã QR cho bàn');
      setFormModal((prev) => ({ ...prev, data: updatedTable }));
      return updatedTable;
    } catch (e) {
      showErrorToast(e);
      return null;
    } finally {
      setIsRegeneratingQr(false);
    }
  };

  const handleSubmitItems = async (payload) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await orderService.addItemsToOrder(payload);
      showSuccessToast(isEn ? 'Items added to table' : 'Đã thêm món vào bàn');
      setAddItemModal({ open: false, table: null });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
    } catch (e) {
      showErrorToast(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMergeTables = async (payload) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await mergeMutation.mutateAsync(payload);
      showSuccessToast(isEn ? 'Tables merged successfully' : 'Đã gộp bàn thành công');
      setMergeModal({ open: false, table: null });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
    } catch (e) {
      showErrorToast(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4 p-0 sm:space-y-6 sm:p-3 lg:p-6">
      <ManagementHeader
        title={copy.title}
        showFilter={true}
        filterOptions={tableStatusFilterOptions}
        filterValue={filter}
        setFilterValue={setFilter}
        filterAllLabel={copy.allStatuses}
        onAddClick={() => {
          if (checkPermission()) {
            setFormErrors({});
            setFormModal({ open: true, data: null });
          }
        }}
        addButtonText={copy.addTable}
        hideAddButton={!canManageTables}
      />
      <div className="mt-6 space-y-4">
        {serviceRequestStats.totalOpen > 0 && (
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold shadow-xs ${
              serviceRequestStats.totalOverdue > 0
                ? 'border-rose-300 bg-rose-50/90 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200'
                : 'border-amber-300 bg-amber-50/90 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <BellRing size={16} className="shrink-0 animate-bounce" />
              <span>
                {copy.openServiceRequests}: {serviceRequestStats.totalOpen}
                {serviceRequestStats.totalOverdue > 0
                  ? isEn
                    ? ` (${serviceRequestStats.totalOverdue} overdue > 5m)`
                    : ` (${serviceRequestStats.totalOverdue} quá hạn > 5 phút)`
                  : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/service-requests')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-black text-slate-900 shadow-xs transition hover:bg-white dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              <span>{copy.viewServiceQueue}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="animate-spin text-indigo-600 dark:text-indigo-400" size={40} />
          </div>
        ) : (
          <TableGrid
            tables={tables.filter((t) => filter === 'ALL' || t.status === filter)}
            orders={orders}
            nowMs={serviceNowMs}
            onAction={handleAction}
            userRole={userRole}
            serviceRequestsByTable={serviceRequestStats.byTable}
            onOpenServiceRequests={(tableId) =>
              navigate(`/admin/service-requests?tableId=${tableId}`)
            }
          />
        )}
      </div>

      {/* Modals */}
      <TableFormModal
        key={formModal.open ? formModal.data?.id || 'new' : 'form-closed'}
        isOpen={formModal.open}
        onClose={() => {
          setFormErrors({});
          setFormModal({ open: false, data: null });
        }}
        initialData={formModal.data}
        onSubmit={handleSaveTable}
        isSubmitting={isSubmitting}
        serverErrors={formErrors}
        onClearServerError={(field) => setFormErrors((current) => ({ ...current, [field]: null }))}
        onRegenerateQr={handleRegenerateQr}
        isRegeneratingQr={isRegeneratingQr}
      />
      <AddItemModal
        key={addItemModal.open ? addItemModal.table?.id || 'new' : 'add-item-closed'}
        isOpen={addItemModal.open}
        onClose={() => setAddItemModal({ open: false, table: null })}
        table={addItemModal.table}
        onSubmit={handleSubmitItems}
        isSubmitting={isSubmitting}
      />

      <OrderDetailModal
        key={
          detailModal.open
            ? detailModal.order?.id || detailModal.table?.id || 'new'
            : 'detail-closed'
        }
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, table: null, order: null })}
        table={detailModal.table}
        order={detailModal.order}
        onOrderUpdate={async ({ reloadOrder = true } = {}) => {
          if (reloadOrder && detailModal.table?.id) {
            const res = await orderService.getCurrentOrder(detailModal.table.id, { force: true });
            setDetailModal((prev) => ({ ...prev, order: res }));
          }
          await queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
        }}
      />

      <PaymentModal
        key={payModal.open ? payModal.order?.id || payModal.table?.id || 'new' : 'pay-closed'}
        isOpen={payModal.open}
        onClose={() => setPayModal({ open: false, table: null, order: null })}
        table={payModal.table}
        order={payModal.order}
        currentUser={user}
        onPaymentSuccess={() => {
          showSuccessToast(isEn ? 'Payment successful' : 'Thanh toán thành công');
          queryClient.invalidateQueries({ queryKey: queryKeys.tables.board });
        }}
      />

      <MergeTableModal
        key={mergeModal.open ? mergeModal.table?.id || 'new' : 'merge-closed'}
        isOpen={mergeModal.open}
        onClose={() => setMergeModal({ open: false, table: null })}
        tables={tables}
        initialTable={mergeModal.table}
        onSubmit={handleMergeTables}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default TableManager;
