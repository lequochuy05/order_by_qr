import { useCallback, useMemo, useState } from 'react';
import { AlertTriangle, ArrowUpDown, Loader2, Plus, Search, Ticket, X } from 'lucide-react';
import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useCrudModal } from '@shared/hooks/useCrudModal.js';
import { useDebouncedValue } from '@shared/hooks/useDebouncedValue.js';
import {
  useCreateVoucherMutation,
  useDeleteVoucherMutation,
  useUpdateVoucherMutation,
  useVoucherPageQuery,
  VOUCHER_STATUSES,
} from '@entities/voucher';
import { FilterDropdown, PaginationControls } from '@shared/ui';
import VoucherModal from './VoucherModal.jsx';
import VoucherTicketCard from './VoucherTicketCard.jsx';
import { formatNumber, normalizeCode, parseBusinessDate } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const VOUCHER_STATUS = {
  [VOUCHER_STATUSES.ACTIVE]: { text: 'Đang dùng' },
  [VOUCHER_STATUSES.INACTIVE]: { text: 'Ngừng' },
  [VOUCHER_STATUSES.EXPIRED]: { text: 'Hết hạn' },
  [VOUCHER_STATUSES.EXHAUSTED]: { text: 'Hết lượt' },
};

const SORT_OPTIONS = [
  { id: 'NEWEST', label: 'Mới nhất' },
  { id: 'EXPIRING_SOON', label: 'Sắp hết hạn' },
  { id: 'MOST_USED', label: 'Dùng nhiều nhất' },
  { id: 'HIGHEST_VALUE', label: 'Giảm giá cao nhất' },
];

const getVoucherStatusInfo = (v) => {
  const now = new Date();
  const from = parseBusinessDate(v.validFrom);
  const to = parseBusinessDate(v.validTo);
  const isUpcoming = from && now < from;
  const isExpired = to && now > to;
  const isExhausted = v.usageLimit > 0 && v.usedCount >= v.usageLimit;
  let value = VOUCHER_STATUSES.ACTIVE;

  if (!v.active) value = VOUCHER_STATUSES.INACTIVE;
  else if (isUpcoming) value = VOUCHER_STATUSES.INACTIVE;
  else if (isExpired) value = VOUCHER_STATUSES.EXPIRED;
  else if (isExhausted) value = VOUCHER_STATUSES.EXHAUSTED;

  return { value, ...VOUCHER_STATUS[value] };
};

const VoucherManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [currentPage, setCurrentPage] = useState(0);
  const [togglingId, setTogglingId] = useState(null);
  const pageSize = 24;

  const crud = useCrudModal();
  const { confirm } = useConfirmModal();
  const debouncedSearchTerm = useDebouncedValue(searchTerm);
  const queryParams = {
    page: currentPage,
    size: pageSize,
    ...(debouncedSearchTerm.trim() ? { q: debouncedSearchTerm.trim() } : {}),
  };
  const { data: voucherData, isFetching: loading } = useVoucherPageQuery(queryParams);
  const vouchers = useMemo(() => voucherData?.content || [], [voucherData]);
  const totalPages = voucherData?.totalPages || 0;
  const totalElements = voucherData?.totalElements || 0;
  const { mutateAsync: createVoucher } = useCreateVoucherMutation();
  const { mutateAsync: updateVoucher } = useUpdateVoucherMutation();
  const { mutateAsync: deleteVoucher } = useDeleteVoucherMutation();

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(0);
  };

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(0);
  };

  const buildPayloadFromData = useCallback((data) => {
    const safeValidFrom =
      data.validFrom && !String(data.validFrom).includes('T')
        ? `${data.validFrom}T00:00:00`
        : data.validFrom;
    const safeValidTo =
      data.validTo && !String(data.validTo).includes('T')
        ? `${data.validTo}T23:59:59`
        : data.validTo;

    const parsedUsageLimit =
      data.usageLimit === null ||
      data.usageLimit === undefined ||
      data.usageLimit === '' ||
      Number(data.usageLimit) === 0
        ? null
        : parseInt(data.usageLimit, 10) || null;

    return {
      ...data,
      code: normalizeCode(data.code),
      type: data.discountPercent ? 'PERCENTAGE' : 'FIXED_AMOUNT',
      discountPercent: data.discountPercent ? parseFloat(data.discountPercent) : null,
      discountAmount: data.discountAmount ? parseFloat(data.discountAmount) : null,
      usageLimit: parsedUsageLimit,
      validFrom: safeValidFrom,
      validTo: safeValidTo,
    };
  }, []);

  const handleSubmit = async (data) => {
    crud.setSubmitting(true);
    const payload = buildPayloadFromData(data);

    try {
      if (crud.editingItem?.id) {
        await updateVoucher({ id: crud.editingItem.id, data: payload });
        showSuccessToast('Đã cập nhật voucher');
      } else {
        await createVoucher(payload);
        showSuccessToast('Đã thêm voucher');
      }
      crud.close();
    } catch (err) {
      const errorMsg = err.message || '';
      if (err?.code === 'VOUCHER_CODE_EXISTS' || errorMsg.includes('Voucher code already exists')) {
        crud.setFormErrors({ code: 'Mã voucher này đã tồn tại trên hệ thống' });
      } else {
        showErrorToast(err);
      }
    } finally {
      crud.setSubmitting(false);
    }
  };

  const handleToggleActive = async (voucher) => {
    if (togglingId) return;
    setTogglingId(voucher.id);
    try {
      const nextActive = !voucher.active;
      await updateVoucher({
        id: voucher.id,
        data: buildPayloadFromData({ ...voucher, active: nextActive }),
      });
      showSuccessToast(nextActive ? `Đã bật voucher ${voucher.code}` : `Đã tắt voucher ${voucher.code}`);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDuplicate = (voucher) => {
    crud.openCreate({
      ...voucher,
      id: null,
      code: `${voucher.code}_COPY`,
      usedCount: 0,
    });
  };

  const handleDelete = async (id) => {
    if (crud.deletingId) return;
    const confirmed = await confirm('Xóa voucher', 'Bạn chắc chắn muốn xóa voucher này?');
    if (!confirmed) return;
    crud.setDeletingId(id);
    try {
      await deleteVoucher(id);
      showSuccessToast('Đã xóa voucher thành công');
    } catch (err) {
      showErrorToast(err);
    } finally {
      crud.setDeletingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {
      ALL: vouchers.length,
      [VOUCHER_STATUSES.ACTIVE]: 0,
      [VOUCHER_STATUSES.INACTIVE]: 0,
      [VOUCHER_STATUSES.EXPIRED]: 0,
      [VOUCHER_STATUSES.EXHAUSTED]: 0,
    };
    vouchers.forEach((v) => {
      const val = getVoucherStatusInfo(v).value;
      counts[val] = (counts[val] || 0) + 1;
    });
    return counts;
  }, [vouchers]);

  const attentionVouchers = useMemo(
    () =>
      vouchers.filter((v) => {
        const val = getVoucherStatusInfo(v).value;
        return val === VOUCHER_STATUSES.EXPIRED || val === VOUCHER_STATUSES.EXHAUSTED;
      }),
    [vouchers],
  );

  const visibleVouchers = useMemo(() => {
    const filtered =
      statusFilter === 'ALL'
        ? vouchers
        : vouchers.filter((v) => getVoucherStatusInfo(v).value === statusFilter);

    return [...filtered].sort((a, b) => {
      if (sortBy === 'EXPIRING_SOON') {
        const timeA = parseBusinessDate(a.validTo)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const timeB = parseBusinessDate(b.validTo)?.getTime() ?? Number.MAX_SAFE_INTEGER;
        return timeA - timeB;
      }
      if (sortBy === 'MOST_USED') {
        return Number(b.usedCount || 0) - Number(a.usedCount || 0);
      }
      if (sortBy === 'HIGHEST_VALUE') {
        const valA = a.discountPercent ? Number(a.discountPercent) * 10000 : Number(a.discountAmount || 0);
        const valB = b.discountPercent ? Number(b.discountPercent) * 10000 : Number(b.discountAmount || 0);
        return valB - valA;
      }
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, [vouchers, statusFilter, sortBy]);

  const filterChips = [
    { id: 'ALL', label: 'Tất cả trạng thái', count: statusCounts.ALL },
    { id: VOUCHER_STATUSES.ACTIVE, label: 'Đang dùng', count: statusCounts[VOUCHER_STATUSES.ACTIVE] },
    { id: VOUCHER_STATUSES.INACTIVE, label: 'Ngừng', count: statusCounts[VOUCHER_STATUSES.INACTIVE] },
    { id: VOUCHER_STATUSES.EXPIRED, label: 'Hết hạn', count: statusCounts[VOUCHER_STATUSES.EXPIRED] },
    { id: VOUCHER_STATUSES.EXHAUSTED, label: 'Hết lượt', count: statusCounts[VOUCHER_STATUSES.EXHAUSTED] },
  ];

  return (
    <div className="w-full min-w-0 space-y-3.5 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header */}
      <section className="qros-admin-tray qros-tk-ph flex-wrap">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Chiến dịch mã ưu đãi &amp; tri ân</p>
          <h1>Quản lý Voucher</h1>
        </div>
        <button
          type="button"
          onClick={() => crud.openCreate()}
          className="qros-admin-btn-pri w-full justify-center sm:w-auto"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Tạo Voucher</span>
        </button>
      </section>

      {/* Attention Banner */}
      {attentionVouchers.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] bg-[var(--qros-soldout-bg)] px-4 py-2.5">
          <p className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--qros-ink)]">
            <AlertTriangle size={15} className="shrink-0 text-[var(--qros-orange)]" />
            <span className="truncate">
              <strong className="font-extrabold text-[var(--qros-orange)]">
                {formatNumber(attentionVouchers.length)} voucher
              </strong>{' '}
              cần xử lý:{' '}
              {attentionVouchers
                .slice(0, 2)
                .map((v) => {
                  const st = getVoucherStatusInfo(v);
                  return `${v.code} (${st.text.toLowerCase()})`;
                })
                .join(', ')}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleStatusFilterChange(VOUCHER_STATUSES.EXPIRED)}
              className="inline-flex h-8 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
            >
              Xem
            </button>
            <button
              type="button"
              onClick={() => crud.openEdit(attentionVouchers[0])}
              className="inline-flex h-8 items-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-extrabold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
            >
              Gia hạn
            </button>
          </div>
        </div>
      )}

      {/* Search + Sort Row */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)]"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Tìm mã voucher..."
            aria-label="Tìm mã voucher"
            className="w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] py-2 pl-9 pr-8 text-xs font-bold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)]/75 focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[var(--qros-muted)] hover:bg-[var(--qros-cream)]"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <FilterDropdown
          options={SORT_OPTIONS}
          value={sortBy}
          allValue="NEWEST"
          highlightFiltered={false}
          icon={ArrowUpDown}
          ariaLabel="Sắp xếp voucher"
          align="left"
          fullWidth
          className="sm:w-48"
          onChange={setSortBy}
        />
      </div>

      {/* Status Filter Chips */}
      <div
        className="qros-tk-chips min-w-0 !py-0.5"
        role="tablist"
        aria-label="Lọc voucher theo trạng thái"
      >
        {filterChips.map((chip) => {
          const active = statusFilter === chip.id;
          return (
            <button
              key={chip.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleStatusFilterChange(chip.id)}
              className={`qros-tk-chip !min-h-[38px] ${active ? 'on' : ''}`}
            >
              <span>
                {chip.label} · {formatNumber(chip.count)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ticket Grid */}
      {loading ? (
        <div className="qros-admin-tray flex h-64 items-center justify-center">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
        </div>
      ) : visibleVouchers.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleVouchers.map((v) => (
            <VoucherTicketCard
              key={v.id}
              voucher={v}
              statusInfo={getVoucherStatusInfo(v)}
              onToggleActive={handleToggleActive}
              onEdit={(item) => crud.openEdit(item)}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              isToggling={togglingId === v.id}
            />
          ))}
        </div>
      ) : (
        <div className="qros-admin-tray flex flex-col items-center justify-center border-dashed py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--qros-cream)] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
            <Ticket size={28} />
          </div>
          <p className="text-base font-extrabold text-[var(--qros-ink)]">
            Không tìm thấy voucher nào.
          </p>
        </div>
      )}

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        itemLabel="voucher"
        loading={loading}
        onPageChange={setCurrentPage}
      />

      <VoucherModal
        key={crud.isOpen ? crud.editingItem?.id || 'new' : 'closed'}
        isOpen={crud.isOpen}
        onClose={crud.close}
        initialData={crud.editingItem}
        onSubmit={handleSubmit}
        isSubmitting={crud.isSubmitting}
        serverErrors={crud.formErrors}
        onClearServerError={crud.clearFormError}
      />
    </div>
  );
};

export default VoucherManager;
