import { useState } from 'react';
import { ORDER_STATUSES, orderService } from '@entities/order';
import {
  useCloseEmptySessionMutation,
  useCreateTableMutation,
  useDeleteTableMutation,
  useMergeTablesMutation,
  useRegenerateQrMutation,
  useUpdateTableMutation,
  useUpdateTableStatusMutation,
} from '@entities/table';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useStatusModal } from '@shared/hooks/useStatusModal.js';
import { getErrorDetails } from '@shared/lib/errorMessages.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { normalizeAreaName } from '../lib/tableBoardFilters.js';

export const useTableActions = ({ boardTables, userRole, canManageTables, settings, isEn, copy }) => {
  const [formModal, setFormModal] = useState({ open: false, data: null });
  const [detailModal, setDetailModal] = useState({ open: false, table: null, order: null });
  const [addItemModal, setAddItemModal] = useState({ open: false, table: null });
  const [payModal, setPayModal] = useState({ open: false, table: null, order: null });
  const [mergeModal, setMergeModal] = useState({ open: false, table: null });
  const [quickActionTableId, setQuickActionTableId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegeneratingQr, setIsRegeneratingQr] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [deletingId, setDeletingId] = useState(null);

  const { showError } = useStatusModal();
  const { confirm } = useConfirmModal();

  const createMutation = useCreateTableMutation();
  const updateMutation = useUpdateTableMutation();
  const updateStatusMutation = useUpdateTableStatusMutation();
  const deleteMutation = useDeleteTableMutation();
  const regenerateQrMutation = useRegenerateQrMutation();
  const mergeMutation = useMergeTablesMutation();
  const closeEmptySessionMutation = useCloseEmptySessionMutation();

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
        const { status, initialStatus, area, ...tableData } = data;
        const updatedTable = await updateMutation.mutateAsync({
          id: data.id,
          data: { ...tableData, area: normalizeAreaName(area) },
        });
        if (status && status !== initialStatus) {
          await updateStatusMutation.mutateAsync({
            id: data.id,
            status,
            version: updatedTable?.version ?? data.version,
          });
        }
      } else {
        await createMutation.mutateAsync({
          ...data,
          area: normalizeAreaName(data.area),
        });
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
      } else if (e?.code === 'VALIDATION_ERROR') {
        const details = getErrorDetails(e);
        const rawDetails = e?.details || e?.data?.details || {};
        const nextFieldErrors = {};
        if (details.tableNumber) {
          nextFieldErrors.tableNumber = isEn
            ? rawDetails.tableNumber || details.tableNumber
            : details.tableNumber;
        }
        if (details.capacity) {
          nextFieldErrors.capacity = isEn
            ? rawDetails.capacity || details.capacity
            : details.capacity;
        }
        if (details.area) {
          nextFieldErrors.area = isEn ? rawDetails.area || details.area : details.area;
        }
        if (Object.keys(nextFieldErrors).length > 0) {
          setFormErrors(nextFieldErrors);
        } else {
          showErrorToast(e);
        }
      } else {
        showErrorToast(e);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegenerateQr = async (id, boardTablesList = boardTables) => {
    if (isRegeneratingQr) return null;
    const targetTable = boardTablesList?.find((t) => t.id === id);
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

  const openCreateForm = () => {
    if (checkPermission()) {
      setFormErrors({});
      setFormModal({ open: true, data: null });
    }
  };

  return {
    formModal,
    setFormModal,
    detailModal,
    setDetailModal,
    addItemModal,
    setAddItemModal,
    payModal,
    setPayModal,
    mergeModal,
    setMergeModal,
    quickActionTableId,
    setQuickActionTableId,
    isSubmitting,
    isRegeneratingQr,
    formErrors,
    setFormErrors,
    handleAction,
    handleSaveTable,
    handleRegenerateQr,
    handleSubmitItems,
    handleMergeTables,
    openCreateForm,
  };
};
