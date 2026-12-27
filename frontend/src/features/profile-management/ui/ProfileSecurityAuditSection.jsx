import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileSearch, Loader2, RefreshCw } from 'lucide-react';

import { authService } from '@entities/session';
import { formatDateTime } from '@shared/lib';
import { showErrorToast } from '@shared/lib/toast.js';

const SEVERITY_STYLES = {
  CRITICAL: 'border-rose-200 bg-rose-50 text-rose-700',
  WARN: 'border-amber-200 bg-amber-50 text-amber-800',
  INFO: 'border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]',
};

const EVENT_TYPE_OPTIONS = [
  '',
  'LOGIN_SUCCESS',
  'LOGIN_FAILED',
  'LOGIN_2FA_FAILED',
  'TOTP_ENABLED',
  'TOTP_DISABLED',
  'SESSION_REVOKED',
  'ALL_SESSIONS_REVOKED',
  'USER_CREATED',
  'USER_ROLE_CHANGED',
  'USER_STATUS_CHANGED',
  'USER_DELETED',
  'USER_PASSWORD_RESET',
  'SETTINGS_UPDATED',
  'LOGO_UPDATED',
];

const ProfileSecurityAuditSection = ({ role }) => {
  const isAdmin = role === 'ADMIN';
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [eventType, setEventType] = useState('');
  const [severity, setSeverity] = useState('');
  const [actorEmail, setActorEmail] = useState('');

  const loadLogs = useCallback(
    async (targetPage = 0) => {
      if (!isAdmin) return;
      setLoading(true);
      try {
        const data = await authService.getSecurityAuditLogs({
          page: targetPage,
          size: 10,
          eventType: eventType || undefined,
          severity: severity || undefined,
          actorEmail: actorEmail.trim() || undefined,
        });
        setLogs(Array.isArray(data?.content) ? data.content : []);
        setPage(Number(data?.page ?? targetPage));
        setTotalPages(Number(data?.totalPages ?? 0));
      } catch (err) {
        showErrorToast(err);
      } finally {
        setLoading(false);
      }
    },
    [isAdmin, eventType, severity, actorEmail],
  );

  useEffect(() => {
    loadLogs(0);
  }, [loadLogs]);

  if (!isAdmin) {
    return null;
  }

  return (
    <section
      id="security-audit-section"
      className="qros-admin-tray min-w-0 transition-all duration-300"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="qros-admin-ic qros-ic-1 !h-12 !w-12 shrink-0 !rounded-2xl">
            <FileSearch size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-black tracking-tight text-[var(--qros-ink)]">
              Nhật ký bảo mật hệ thống
            </h2>
            <p className="text-sm font-medium text-[var(--qros-muted)]">
              Theo dõi đăng nhập, thay đổi 2FA, phân quyền, cấu hình và thu hồi phiên (chỉ Admin).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadLogs(page)}
          disabled={loading}
          className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-forest)] disabled:opacity-60"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Làm mới
        </button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <select
          value={eventType}
          onChange={(e) => setEventType(e.target.value)}
          aria-label="Lọc loại sự kiện bảo mật"
          className="rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2 text-xs font-semibold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-orange)]"
        >
          <option value="">Tất cả loại sự kiện</option>
          {EVENT_TYPE_OPTIONS.filter(Boolean).map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          aria-label="Lọc mức độ cảnh báo"
          className="rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2 text-xs font-semibold text-[var(--qros-ink)] outline-none focus:border-[var(--qros-orange)]"
        >
          <option value="">Tất cả mức độ</option>
          <option value="INFO">INFO</option>
          <option value="WARN">WARN</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        <input
          type="text"
          value={actorEmail}
          onChange={(e) => setActorEmail(e.target.value)}
          placeholder="Tìm theo email thực hiện..."
          className="rounded-xl border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-2 text-xs text-[var(--qros-ink)] outline-none focus:border-[var(--qros-orange)]"
        />
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-[var(--qros-muted)]">
          <Loader2 className="animate-spin" size={16} /> Đang tải nhật ký bảo mật...
        </div>
      ) : logs.length === 0 ? (
        <p className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-4 text-sm text-[var(--qros-muted)]">
          Chưa có sự kiện phù hợp bộ lọc.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)]">
            <table className="min-w-full divide-y divide-[var(--qros-line)] text-left text-xs">
              <thead className="bg-[var(--qros-cream)]/70 font-bold uppercase tracking-wider text-[var(--qros-muted)]">
                <tr>
                  <th className="px-3.5 py-2.5">Thời gian</th>
                  <th className="px-3.5 py-2.5">Mức độ</th>
                  <th className="px-3.5 py-2.5">Sự kiện</th>
                  <th className="px-3.5 py-2.5">Người thực hiện</th>
                  <th className="px-3.5 py-2.5">IP</th>
                  <th className="px-3.5 py-2.5">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--qros-line)]">
                {logs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[var(--qros-cream)]/30">
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--qros-muted)]">
                      {entry.createdAt ? formatDateTime(entry.createdAt) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          SEVERITY_STYLES[entry.severity] || SEVERITY_STYLES.INFO
                        }`}
                      >
                        {entry.severity}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-bold text-[var(--qros-ink)]">
                      {entry.eventType}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[var(--qros-ink)]">
                      {entry.actorEmail || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono text-[var(--qros-muted)]">
                      {entry.clientIp || '—'}
                    </td>
                    <td className="max-w-md px-3.5 py-2.5 text-[var(--qros-muted)]">
                      {entry.details || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 text-xs">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => loadLogs(page - 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--qros-line)] bg-white px-3 py-1.5 font-bold text-[var(--qros-ink)] disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Trước
              </button>
              <span className="font-semibold text-[var(--qros-muted)]">
                Trang {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page + 1 >= totalPages}
                onClick={() => loadLogs(page + 1)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--qros-line)] bg-white px-3 py-1.5 font-bold text-[var(--qros-ink)] disabled:opacity-40"
              >
                Sau <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default ProfileSecurityAuditSection;
