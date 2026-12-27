import { useCallback, useEffect, useState } from 'react';
import { Laptop, Loader2, LogOut, RefreshCw, Shield, Trash2 } from 'lucide-react';

import { authService } from '@entities/session';
import { formatDateTime } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const summarizeUserAgent = (ua) => {
  if (!ua) return 'Thiết bị không xác định';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
  if (/Mac OS X/i.test(ua)) return 'macOS';
  if (/Windows/i.test(ua)) return 'Windows';
  if (/Linux/i.test(ua)) return 'Linux';
  return ua.slice(0, 48);
};

const ProfileSessionsSection = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authService.getActiveSessions();
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      showErrorToast(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRevokeOne = async (familyId) => {
    setRevokingId(familyId);
    try {
      await authService.revokeActiveSession(familyId);
      setSessions((prev) => prev.filter((item) => item.familyId !== familyId));
      showSuccessToast('Đã thu hồi phiên thiết bị.');
    } catch (err) {
      showErrorToast(err);
    } finally {
      setRevokingId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingOthers(true);
    try {
      await authService.revokeOtherSessions();
      showSuccessToast('Đã đăng xuất tất cả thiết bị khác.');
      await loadSessions();
    } catch (err) {
      showErrorToast(err);
    } finally {
      setRevokingOthers(false);
    }
  };

  const otherCount = sessions.filter((s) => !s.current).length;

  return (
    <section
      id="active-sessions-section"
      className="qros-admin-tray min-w-0 transition-all duration-300"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="qros-admin-ic qros-ic-2 !h-12 !w-12 shrink-0 !rounded-2xl">
            <Laptop size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-black tracking-tight text-[var(--qros-ink)]">
              Phiên đăng nhập đang hoạt động
            </h2>
            <p className="text-sm font-medium text-[var(--qros-muted)]">
              Kiểm soát các thiết bị đang giữ phiên đăng nhập của bạn (tối đa 10 thiết bị).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadSessions}
            disabled={loading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 text-xs font-bold text-[var(--qros-ink)] hover:border-[var(--qros-forest)] disabled:opacity-60"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Làm mới
          </button>
          {otherCount > 0 && (
            <button
              type="button"
              onClick={handleRevokeOthers}
              disabled={revokingOthers}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
            >
              {revokingOthers ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />}
              Đăng xuất {otherCount} thiết bị khác
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-[var(--qros-muted)]">
          <Loader2 className="animate-spin" size={16} /> Đang tải danh sách phiên...
        </div>
      ) : sessions.length === 0 ? (
        <p className="rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-4 text-sm text-[var(--qros-muted)]">
          Chưa ghi nhận phiên refresh nào đang hoạt động.
        </p>
      ) : (
        <div className="divide-y divide-[var(--qros-line)] overflow-hidden rounded-2xl border border-[var(--qros-line)] bg-[var(--qros-white)]">
          {sessions.map((session) => (
            <div
              key={session.familyId}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--qros-cream)] text-[var(--qros-forest-ink)]">
                  {session.current ? <Shield size={16} /> : <Laptop size={16} />}
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-bold text-[var(--qros-ink)]">
                      {summarizeUserAgent(session.userAgent)}
                    </span>
                    {session.current && (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        Phiên hiện tại
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--qros-muted)]">
                    IP: <span className="font-mono">{session.ip || 'Không rõ'}</span> · Hoạt động:{' '}
                    {session.lastRefreshedAt ? formatDateTime(session.lastRefreshedAt) : '—'}
                  </p>
                </div>
              </div>

              {!session.current && (
                <button
                  type="button"
                  onClick={() => handleRevokeOne(session.familyId)}
                  disabled={revokingId === session.familyId}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  {revokingId === session.familyId ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                  Thu hồi
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ProfileSessionsSection;
