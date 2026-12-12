import { useMemo, useState } from 'react';
import { UsersRound } from 'lucide-react';

import { getTableStatusMeta, TABLE_STATUSES } from '@entities/table';
import { formatOrderSource } from '@shared/lib';
import { ModalActions, ModalHeader, SharedModal } from '@shared/ui';

const FORM_ID = 'merge-table-form';

const sortTables = (tables) =>
  [...tables].sort((a, b) =>
    String(a.tableNumber).localeCompare(String(b.tableNumber), undefined, { numeric: true }),
  );

const MergeTableModal = ({
  isOpen,
  onClose,
  tables = [],
  initialTable,
  onSubmit,
  isSubmitting,
}) => {
  const [selectedIds, setSelectedIds] = useState(() =>
    initialTable?.memberTableIds?.length
      ? initialTable.memberTableIds
      : initialTable?.id
        ? [initialTable.id]
        : [],
  );
  const [primaryTableId, setPrimaryTableId] = useState(() =>
    String(initialTable?.primaryTableId || initialTable?.id || ''),
  );
  const [guestCount, setGuestCount] = useState(() =>
    initialTable?.guestCount ? String(initialTable.guestCount) : '',
  );
  const [error, setError] = useState('');
  const MAX_MERGE = 6;

  const candidates = useMemo(
    () =>
      sortTables(
        tables.filter(
          (table) =>
            table.status !== TABLE_STATUSES.INACTIVE &&
            (!table.sessionId || table.sessionId === initialTable?.sessionId),
        ),
      ),
    [initialTable?.sessionId, tables],
  );

  const selectedTables = useMemo(
    () => candidates.filter((table) => selectedIds.includes(table.id)),
    [candidates, selectedIds],
  );
  const totalCapacity = selectedTables.reduce(
    (sum, table) => sum + (Number(table.capacity) || 0),
    0,
  );
  const displayName = selectedTables.length
    ? formatOrderSource(
        selectedTables
          .map((table) => formatOrderSource(table, { includePrefix: false }))
          .join(' + '),
      )
    : 'Chưa chọn bàn';

  if (!isOpen) return null;

  const toggleTable = (tableId) => {
    const next = selectedIds.includes(tableId)
      ? selectedIds.filter((id) => id !== tableId)
      : [...selectedIds, tableId];

    setSelectedIds(next);
    if (String(tableId) === String(primaryTableId)) {
      setPrimaryTableId(next[0] ? String(next[0]) : '');
    } else if (!primaryTableId) {
      setPrimaryTableId(String(tableId));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const guests = Number(guestCount);

    if (selectedIds.length < 2) {
      setError(`Vui lòng chọn tối thiểu 2 bàn để gộp.`);
      return;
    }
    if (selectedIds.length > MAX_MERGE) {
      setError(`Chỉ được chọn tối đa ${MAX_MERGE} bàn trong một lần gộp.`);
      return;
    }
    if (!primaryTableId || !selectedIds.includes(Number(primaryTableId))) {
      setError('Vui lòng chọn bàn chính trong nhóm đã chọn.');
      return;
    }
    if (!Number.isInteger(guests) || guests < 1) {
      setError('Số khách phải lớn hơn 0.');
      return;
    }
    if (guests > totalCapacity) {
      setError(`Số khách vượt quá tổng sức chứa ${totalCapacity} chỗ.`);
      return;
    }

    setError('');
    await onSubmit({
      primaryTableId: Number(primaryTableId),
      tableIds: selectedIds,
      guestCount: guests,
    });
  };

  return (
    <SharedModal
      isOpen={isOpen}
      onClose={onClose}
      className="max-w-3xl !overflow-hidden !rounded-[28px] !p-0"
      ariaLabel="Gộp bàn"
    >
      <ModalHeader title="Gộp bàn" subtitle="Một phiên, một order chung" onClose={onClose} />

      <form
        id={FORM_ID}
        onSubmit={handleSubmit}
        className="custom-scrollbar flex-1 space-y-5 overflow-y-auto bg-[var(--qros-cream)]/60 p-5 sm:p-6"
      >
        <div className="rounded-[20px] border border-[var(--qros-forest)]/25 bg-[var(--qros-forest)] p-4 text-sm font-semibold text-white shadow-sm">
          <div className="flex items-center gap-2 font-['Anton'] text-lg tracking-wide text-[var(--qros-lime)]">
            <UsersRound size={18} /> {displayName}
          </div>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-white/80">
            {guestCount || 0} khách / {totalCapacity} chỗ
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {candidates.map((table) => {
            const checked = selectedIds.includes(table.id);
            return (
              <label
                key={table.id}
                className={`cursor-pointer rounded-[18px] border p-3.5 transition ${
                  checked
                    ? 'border-[var(--qros-forest)] bg-[var(--qros-lime)]/20 text-[var(--qros-forest-ink)] shadow-xs'
                    : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!checked && selectedIds.length >= MAX_MERGE}
                    onChange={() => toggleTable(table.id)}
                    className="h-4 w-4 accent-[var(--qros-forest)]"
                  />
                  <span className="font-extrabold">{formatOrderSource(table)}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[var(--qros-muted)]">
                  {table.capacity} chỗ • {getTableStatusMeta(table.status).label}
                </p>
              </label>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-xs font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            <span>Bàn chính</span>
            <select
              value={primaryTableId}
              onChange={(event) => setPrimaryTableId(event.target.value)}
              className="w-full rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 text-sm font-bold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
            >
              <option value="">Chọn bàn chính</option>
              {selectedTables.map((table) => (
                <option key={table.id} value={table.id}>
                  {formatOrderSource(table)}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-xs font-extrabold uppercase tracking-wider text-[var(--qros-muted)]">
            <span>Số khách</span>
            <input
              type="number"
              min="1"
              value={guestCount}
              onChange={(event) => setGuestCount(event.target.value)}
              className="w-full rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 font-mono text-sm font-black text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-2 focus:ring-[var(--qros-lime)]/40"
              placeholder="Ví dụ: 6"
            />
          </label>
        </div>

        {error && (
          <p className="rounded-2xl border border-[var(--qros-orange)]/40 bg-[var(--qros-orange)]/10 px-3.5 py-2.5 text-sm font-bold text-[var(--qros-orange)]">
            {error}
          </p>
        )}
      </form>

      <ModalActions
        formId={FORM_ID}
        onClose={onClose}
        submitLabel="Gộp bàn"
        submittingLabel="Đang gộp..."
        isSubmitting={isSubmitting}
      />
    </SharedModal>
  );
};

export default MergeTableModal;
