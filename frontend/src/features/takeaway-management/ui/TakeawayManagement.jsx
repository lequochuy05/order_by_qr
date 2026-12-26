import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Check,
  Clock,
  Loader2,
  Plus,
  RefreshCw,
  ShoppingBag,
  TicketIcon,
  UtensilsCrossed,
} from 'lucide-react';
import { useAuth } from '@entities/session';
import { getOrderFinalAmount, ORDER_TYPES, orderService } from '@entities/order';
import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { formatCurrency, formatItemCount, formatNumber, formatOrderCode } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';
import { useTranslation } from '@shared/lib/i18n';
import { useTakeawayOrders, useTakeawayTodaySummary } from '../model/useTakeawayOrders.js';
import {
  computeTakeawayStats,
  formatOrderItemsPreview,
  getActiveTakeawayItems,
  getOrderElapsedMinutes,
  getTakeawayBucket,
  TAKEAWAY_BUCKET_LABELS,
  TAKEAWAY_FILTERS,
} from '../lib/takeawaySummary.js';

const TakeawayManagement = ({ AddItemModal, OrderDetailModal, PaymentModal } = {}) => {
  const { user } = useAuth();
  const canPay = ['ADMIN', 'MANAGER', 'CASHIER'].includes(user?.role);
  const { language, isEn, copy } = useTranslation('takeaway');
  const [addItemModal, setAddItemModal] = useState({ open: false });
  const [detailModal, setDetailModal] = useState({ open: false, order: null });
  const [payModal, setPayModal] = useState({ open: false, order: null });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const { data: orders = [], isLoading, error, refetch } = useTakeawayOrders();
  const { data: todaySummary, refetch: refetchSummary } = useTakeawayTodaySummary();

  const stats = useMemo(() => {
    const activeStats = computeTakeawayStats(orders);
    if (!todaySummary) return activeStats;
    return {
      ...activeStats,
      totalCount: Number(todaySummary.totalCount ?? activeStats.totalCount),
      totalRevenue: Number(todaySummary.totalRevenue ?? activeStats.totalRevenue),
      paidRevenue: Number(todaySummary.paidRevenue ?? activeStats.paidRevenue),
    };
  }, [orders, todaySummary]);

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter((order) => getTakeawayBucket(order) === activeFilter);
  }, [orders, activeFilter]);

  const handleCreateOrder = () => {
    setAddItemModal({ open: true });
  };

  const handleSubmitItems = async (payload) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await orderService.addItemsToOrder({
        ...payload,
        orderType: ORDER_TYPES.TAKEAWAY,
      });
      showSuccessToast(isEn ? 'Takeaway order created' : 'Đã tạo đơn mang về');
      setAddItemModal({ open: false });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.activeTakeaway });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.takeawayTodaySummary });
    } catch (e) {
      showErrorToast(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDetail = async (order) => {
    try {
      const fullOrder = order?.id
        ? await orderService.getActiveTakeawayOrderById(order.id)
        : null;
      setDetailModal({ open: true, order: fullOrder || order });
    } catch (e) {
      const status = e?.status ?? e?.response?.status;
      if (status === 403 || status === 404) {
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.activeTakeaway });
        queryClient.invalidateQueries({ queryKey: queryKeys.orders.takeawayTodaySummary });
      }
      showErrorToast(e);
    }
  };

  const handlePay = async (order) => {
    if (!canPay || order?.paymentStatus === 'PAID') return;
    try {
      const fullOrder = order?.id ? await orderService.getOrderById(order.id) : order;
      setPayModal({ open: true, order: fullOrder || order });
    } catch (e) {
      showErrorToast(e);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up">
      {/* Page Header Tray */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">
            {isEn ? 'Customer takeaway pickup' : 'Khách đặt mang đi'}
          </p>
          <h1>{copy.title}</h1>
        </div>
        <button type="button" onClick={handleCreateOrder} className="qros-admin-btn-pri">
          <Plus size={18} strokeWidth={2.5} />
          <span>{copy.newOrder}</span>
        </button>
      </section>

      {/* 4 Takeaway KPI Cards */}
      <section className="qros-admin-kpis" aria-label={isEn ? 'Takeaway summary' : 'Tổng quan mang về'}>
        {/* KPI 1: Đơn hôm nay */}
        <div className="qros-admin-kpi qros-admin-kpi--hot">
          <div className="mb-3.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="qros-admin-lbl">{isEn ? 'Orders today' : 'Đơn hôm nay'}</div>
              <div className="qros-admin-kpi-num mt-1">
                {formatNumber(stats.totalCount)}
                <small className="ml-1 text-[14px] font-semibold opacity-80">
                  {isEn ? 'orders' : 'đơn'}
                </small>
              </div>
            </div>
            <div className="qros-admin-ic qros-ic-1">
              <ShoppingBag size={22} />
            </div>
          </div>
          <div className="qros-admin-kpi-foot">
            <span className="qros-admin-tag">{isEn ? 'Takeaway' : 'Mang về'}</span>
            <span>{isEn ? 'Since 00:00' : 'Tính từ 00:00'}</span>
          </div>
        </div>

        {/* KPI 2: Đang chuẩn bị */}
        <div className="qros-admin-kpi">
          <div className="mb-3.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="qros-admin-lbl">{isEn ? 'Preparing' : 'Đang chuẩn bị'}</div>
              <div className="qros-admin-kpi-num mt-1">{formatNumber(stats.preparingCount)}</div>
            </div>
            <div className="qros-admin-ic qros-ic-2">
              <UtensilsCrossed size={22} />
            </div>
          </div>
          <div className="qros-admin-kpi-foot">
            <span className="qros-admin-tag">{isEn ? 'In kitchen' : 'Bếp đang làm'}</span>
            <span>{isEn ? 'Waiting to serve' : 'Chờ ra món'}</span>
          </div>
        </div>

        {/* KPI 3: Chờ thanh toán */}
        <div className="qros-admin-kpi">
          <div className="mb-3.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="qros-admin-lbl">
                {isEn ? 'Awaiting payment' : 'Chờ thanh toán'}
              </div>
              <div className="qros-admin-kpi-num mt-1">
                {formatNumber(stats.awaitingPaymentCount)}
              </div>
            </div>
            <div className="qros-admin-ic qros-ic-3">
              <TicketIcon size={22} />
            </div>
          </div>
          <div className="qros-admin-kpi-foot">
            <span className="qros-admin-tag">{isEn ? 'Unpaid' : 'Cần thu tiền'}</span>
            <span>{isEn ? 'Tap to settle' : 'Bấm thanh toán'}</span>
          </div>
        </div>

        {/* KPI 4: Doanh thu mang về */}
        <div className="qros-admin-kpi">
          <div className="mb-3.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="qros-admin-lbl">
                {isEn ? 'Takeaway revenue' : 'Doanh thu mang về'}
              </div>
              <div className="qros-admin-kpi-num mt-1">{formatCurrency(stats.totalRevenue)}</div>
            </div>
            <div className="qros-admin-ic qros-ic-4">
              <BarChart3 size={22} />
            </div>
          </div>
          <div className="qros-admin-kpi-foot">
            <span className="qros-admin-tag">
              {isEn ? 'Paid' : 'Đã thu'} {formatNumber(stats.paidRevenue)}
            </span>
            <span>{isEn ? 'Estimated today' : 'Tạm tính hôm nay'}</span>
          </div>
        </div>
      </section>

      {/* Status Filter Chips */}
      <div className="qros-tk-chips" role="tablist" aria-label={copy.statusFilter}>
        {TAKEAWAY_FILTERS.map((filter) => {
          const active = activeFilter === filter.id;
          const count = stats.countsByBucket[filter.id] ?? 0;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveFilter(filter.id)}
              className={`qros-tk-chip ${active ? 'on' : ''}`}
            >
              <span>{isEn ? filter.en : filter.vi}</span>
              <em>{formatNumber(count)}</em>
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      {isLoading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
          <p className="text-sm font-semibold text-[var(--qros-muted)]">
            {isEn ? 'Loading takeaway orders...' : 'Đang tải danh sách đơn mang về...'}
          </p>
        </div>
      ) : error ? (
        <div className="flex min-h-[320px] items-center justify-center p-4">
          <div className="qros-admin-tray max-w-sm text-center shadow-lg">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]">
              <AlertCircle size={26} />
            </div>
            <p className="qros-admin-head mb-1 text-xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {isEn ? 'Unable to load data' : 'Không thể tải dữ liệu'}
            </p>
            <p className="mb-5 text-xs text-[var(--qros-muted)]">
              {isEn
                ? 'Please check your connection and try again.'
                : 'Vui lòng kiểm tra kết nối và thử lại.'}
            </p>
            <button
              type="button"
              onClick={() => {
                refetch();
                refetchSummary();
              }}
              className="qros-admin-btn-pri"
            >
              <RefreshCw size={15} />
              <span>{isEn ? 'Retry' : 'Thử lại'}</span>
            </button>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="qros-admin-tray flex flex-col items-center justify-center space-y-4 py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]">
            <ShoppingBag size={36} />
          </div>
          <div>
            <p className="qros-admin-head text-2xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {copy.emptyTakeaway}
            </p>
            <p className="mt-1 text-sm font-medium text-[var(--qros-muted)]">
              {isEn
                ? 'Click "New order" to begin serving takeaway customers.'
                : 'Bấm "Tạo đơn mới" để bắt đầu phục vụ khách mang về.'}
            </p>
          </div>
          <button type="button" onClick={handleCreateOrder} className="qros-admin-btn-pri">
            <Plus size={18} strokeWidth={2.5} />
            <span>{copy.newOrder}</span>
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="qros-admin-tray flex flex-col items-center justify-center space-y-3 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-muted)]">
            <ShoppingBag size={28} />
          </div>
          <p className="qros-admin-head text-xl text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            {isEn ? 'No orders in this status' : 'Không có đơn ở trạng thái này'}
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className="qros-admin-btn"
          >
            {isEn ? 'Show all orders' : 'Xem tất cả đơn'}
          </button>
        </div>
      ) : (
        <section className="qros-tk-grid" aria-label={copy.title}>
          {filteredOrders.map((order) => {
            const finalAmount = getOrderFinalAmount(order);
            const bucket = getTakeawayBucket(order);
            const bucketLabel = isEn
              ? TAKEAWAY_BUCKET_LABELS[bucket].en
              : TAKEAWAY_BUCKET_LABELS[bucket].vi;
            const activeItemsCount = getActiveTakeawayItems(order).length;
            const itemsPreview = formatOrderItemsPreview(order, language);
            const elapsedMinutes = getOrderElapsedMinutes(order.createdAt, nowMs);
            const isLate = elapsedMinutes > 15 && bucket !== 'paid';
            const isPaid = bucket === 'paid';
            const showSingleButton = !isPaid && !canPay;

            return (
              <article key={order.id} className="qros-tk-card">
                <div className="qros-tk-oh">
                  <h3>{formatOrderCode(order, { withNoun: true, language })}</h3>
                  <span className={`qros-tk-bd qros-tk-bd--${bucket}`}>{bucketLabel}</span>
                </div>

                <div className="qros-tk-om">
                  <span className={isLate ? 'late' : ''}>
                    <Clock size={16} />
                    {elapsedMinutes} {isEn ? 'min' : 'phút'}
                  </span>
                  <span>
                    <ShoppingBag size={16} />
                    {formatItemCount(activeItemsCount, language)}
                  </span>
                </div>

                {itemsPreview && (
                  <p className="qros-tk-oi" title={itemsPreview}>
                    {itemsPreview}
                  </p>
                )}

                <div className="qros-tk-ot">
                  <span className="qros-admin-lbl">{isEn ? 'Total' : 'Tổng tiền'}</span>
                  <b>{formatCurrency(finalAmount)}</b>
                </div>

                <div className={`qros-tk-oa ${showSingleButton ? 'qros-tk-oa--single' : ''}`}>
                  <button
                    type="button"
                    onClick={() => handleDetail(order)}
                    className="qros-tk-btn-out"
                  >
                    {isEn ? 'Details' : 'Chi tiết'}
                  </button>

                  {isPaid ? (
                    <button type="button" disabled className="qros-tk-btn-done">
                      <Check size={15} strokeWidth={2.75} />
                      <span>{isEn ? 'Paid' : 'Đã thanh toán'}</span>
                    </button>
                  ) : (
                    canPay && (
                      <button
                        type="button"
                        onClick={() => handlePay(order)}
                        className="qros-admin-btn-pri qros-tk-btn-pay"
                      >
                        {isEn ? 'Payment' : 'Thanh toán'}
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Modals - reuse from order-modals */}
      <AddItemModal
        key={addItemModal.open ? 'takeaway-add' : 'add-closed'}
        isOpen={addItemModal.open}
        onClose={() => setAddItemModal({ open: false })}
        table={null}
        onSubmit={handleSubmitItems}
        isSubmitting={isSubmitting}
      />

      <OrderDetailModal
        key={detailModal.open ? detailModal.order?.id || 'detail-closed' : 'detail-closed'}
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, order: null })}
        table={{ orderType: ORDER_TYPES.TAKEAWAY }}
        order={detailModal.order}
        onOrderUpdate={async ({ reloadOrder = true } = {}) => {
          if (reloadOrder && detailModal.order?.id) {
            try {
              const res = await orderService.getActiveTakeawayOrderById(detailModal.order.id);
              setDetailModal((prev) => ({ ...prev, order: res }));
            } catch (e) {
              const status = e?.status ?? e?.response?.status;
              if (status === 403 || status === 404) {
                setDetailModal({ open: false, order: null });
              } else {
                showErrorToast(e);
              }
            }
          }
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: queryKeys.orders.activeTakeaway }),
            queryClient.invalidateQueries({ queryKey: queryKeys.orders.takeawayTodaySummary }),
          ]);
        }}
      />

      <PaymentModal
        key={payModal.open ? payModal.order?.id || 'pay-closed' : 'pay-closed'}
        isOpen={payModal.open}
        onClose={() => setPayModal({ open: false, order: null })}
        table={{ orderType: ORDER_TYPES.TAKEAWAY }}
        order={payModal.order}
        currentUser={user}
        onPaymentSuccess={() => {
          showSuccessToast(isEn ? 'Payment successful' : 'Thanh toán thành công');
          queryClient.invalidateQueries({ queryKey: queryKeys.orders.activeTakeaway });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.takeawayTodaySummary });
        }}
      />
    </div>
  );
};

export default TakeawayManagement;
