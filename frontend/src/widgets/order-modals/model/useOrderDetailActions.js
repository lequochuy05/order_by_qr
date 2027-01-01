import { useCallback, useEffect, useRef, useState } from 'react';
import { ORDER_ITEM_STATUSES, orderService } from '@entities/order';
import { useWebSocket } from '@shared/hooks/useWebSocket.js';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const nextWsSuppressUntil = () => Date.now() + 3_000;

export const useOrderDetailActions = ({ isOpen, order, onOrderUpdate }) => {
  const [items, setItems] = useState(order?.orderItems || []);
  const [prevOrder, setPrevOrder] = useState(order);
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal] = useState({ quantity: 1, notes: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [preparingItemIds, setPreparingItemIds] = useState(() => new Set());

  const preparingItemIdsRef = useRef(new Set());
  const preparedRequestQueueRef = useRef(Promise.resolve());
  const orderIdRef = useRef(order?.id);
  const suppressWsReloadUntilRef = useRef(0);
  const wsTimerRef = useRef(null);

  useEffect(() => {
    orderIdRef.current = order?.id;
  }, [order?.id]);

  useEffect(
    () => () => {
      if (wsTimerRef.current) clearTimeout(wsTimerRef.current);
    },
    [],
  );

  const handleWsMessage = useCallback(() => {
    if (!isOpen || !orderIdRef.current || !onOrderUpdate) return;
    if (Date.now() < suppressWsReloadUntilRef.current) return;
    if (wsTimerRef.current) clearTimeout(wsTimerRef.current);
    wsTimerRef.current = setTimeout(onOrderUpdate, 300);
  }, [isOpen, onOrderUpdate]);

  useWebSocket('/topic/orders', handleWsMessage, { scope: 'admin' });

  if (order !== prevOrder) {
    setPrevOrder(order);
    setItems(order?.orderItems || []);
  }

  const handlePrepared = (itemId) => {
    if (preparingItemIdsRef.current.has(itemId)) return;

    preparingItemIdsRef.current.add(itemId);
    suppressWsReloadUntilRef.current = nextWsSuppressUntil();
    setPreparingItemIds(new Set(preparingItemIdsRef.current));

    preparedRequestQueueRef.current = preparedRequestQueueRef.current
      .then(async () => {
        try {
          await orderService.updateItemStatus(itemId, ORDER_ITEM_STATUSES.FINISHED);
          setItems((prev) =>
            prev.map((i) =>
              i.id === itemId ? { ...i, prepared: true, status: ORDER_ITEM_STATUSES.FINISHED } : i,
            ),
          );
          showSuccessToast('Đã hoàn tất chuẩn bị món');
          await onOrderUpdate?.({ reloadOrder: false });
        } catch (error) {
          showErrorToast(error);
        }
      })
      .finally(() => {
        preparingItemIdsRef.current.delete(itemId);
        setPreparingItemIds(new Set(preparingItemIdsRef.current));
      });
  };

  const cancelDelete = () => setConfirmDeleteId(null);

  const handleDelete = async (itemId) => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await orderService.deleteOrderItem(itemId);
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...i, prepared: true, status: ORDER_ITEM_STATUSES.CANCELLED } : i,
        ),
      );
      setConfirmDeleteId(null);
      showSuccessToast('Đã hủy món thành công');
      await onOrderUpdate();
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsDeleting(false);
      setConfirmDeleteId(null);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditVal({ quantity: item.quantity, notes: item.notes || '' });
  };

  const saveEdit = async (itemId) => {
    if (isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      await orderService.updateOrderItem(itemId, editVal);
      setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...editVal } : i)));
      setEditingId(null);
      showSuccessToast('Cập nhật món thành công');
      await onOrderUpdate();
    } catch (error) {
      showErrorToast(error);
    } finally {
      setIsSavingEdit(false);
    }
  };

  return {
    items,
    editingId,
    setEditingId,
    editVal,
    setEditVal,
    confirmDeleteId,
    setConfirmDeleteId,
    isDeleting,
    isSavingEdit,
    preparingItemIds,
    handlePrepared,
    cancelDelete,
    handleDelete,
    startEdit,
    saveEdit,
  };
};
