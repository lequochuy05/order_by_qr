import { useEffect, useRef, useState } from 'react';
import { Loader2, Lock, LogOut, Mail, MoreVertical, Pencil, Phone, Trash2 } from 'lucide-react';
import { useAuth } from '@entities/session';
import { formatPhone, formatRole } from '@shared/lib';
import { useTranslation } from '@shared/lib/i18n';
import { canManageStaff, canRevokeStaffSessions } from '../lib/staffPermissions.js';

const getInitials = (fullName = '') => {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getAvatarBadgeStyle = (role, status) => {
  if (status === 'INACTIVE') {
    return 'bg-[var(--qros-cream)] text-[var(--qros-muted)] ring-2 ring-[var(--qros-line)]';
  }
  if (status === 'BANNED') {
    return 'bg-[var(--qros-cream)] text-[var(--qros-forest)] ring-2 ring-[var(--qros-orange)]';
  }
  switch (role) {
    case 'ADMIN':
      return 'bg-[var(--qros-orange)] text-white ring-2 ring-[var(--qros-lime)]';
    case 'MANAGER':
      return 'bg-[var(--qros-forest)] text-white ring-2 ring-[var(--qros-lime)]';
    case 'CASHIER':
      return 'bg-[var(--qros-lime)] text-[var(--qros-forest)] ring-2 ring-[var(--qros-lime)]/60';
    case 'CHEF':
      return 'bg-[var(--qros-cream)] text-[var(--qros-orange)] ring-2 ring-[var(--qros-orange)]/40';
    default:
      return 'bg-[var(--qros-cream)] text-[var(--qros-forest)] ring-2 ring-[var(--qros-lime)]';
  }
};

const getStatusBadgeMeta = (status) => {
  switch (status) {
    case 'ACTIVE':
      return {
        label: 'HOẠT ĐỘNG',
        cls: 'bg-[var(--qros-lime)] text-[var(--qros-forest)]',
      };
    case 'BANNED':
      return {
        label: 'ĐÃ KHÓA',
        cls: 'bg-[var(--qros-orange)] text-white',
      };
    default:
      return {
        label: 'NGỪNG HOẠT ĐỘNG',
        cls: 'border border-[var(--qros-line)] bg-[var(--qros-cream)] text-[var(--qros-muted)]',
      };
  }
};

const UserCard = ({ staff, onEdit, onDelete, onRevokeSessions, revokingSessions = false }) => {
  const { user: currentUser } = useAuth();
  const { t } = useTranslation('staffs');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  if (!staff) return null;

  const canManage = canManageStaff(currentUser, staff);
  const canRevokeSessions =
    canRevokeStaffSessions(currentUser, staff) && typeof onRevokeSessions === 'function';

  const statusMeta = getStatusBadgeMeta(staff.status);
  const phoneDisplay = staff.phone ? formatPhone(staff.phone, '') : '';

  return (
    <article className="relative flex h-full flex-col justify-between rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-4 shadow-xs transition hover:shadow-md sm:p-5">
      {/* Top: Avatar + Name + Role + Kebab */}
      <div className="flex items-start gap-3.5">
        {staff.avatarUrl ? (
          <img
            src={staff.avatarUrl}
            alt={staff.fullName}
            className={`h-14 w-14 shrink-0 rounded-full object-cover ring-offset-2 ring-offset-[var(--qros-white)] ${
              staff.status === 'BANNED'
                ? 'ring-2 ring-[var(--qros-orange)]'
                : staff.status === 'INACTIVE'
                  ? 'ring-2 ring-[var(--qros-line)]'
                  : 'ring-2 ring-[var(--qros-lime)]'
            }`}
          />
        ) : (
          <div
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-['Anton'] text-lg tracking-wider ring-offset-2 ring-offset-[var(--qros-white)] ${getAvatarBadgeStyle(
              staff.role,
              staff.status,
            )}`}
          >
            {getInitials(staff.fullName)}
          </div>
        )}

        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="text-base font-extrabold leading-snug text-[var(--qros-ink)]">
            {staff.fullName}
          </h3>
          <p className="mt-0.5 text-xs font-bold italic text-[var(--qros-orange)]">
            {formatRole(staff.role)}
          </p>
        </div>

        {canManage && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Thao tác nhân viên"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
            >
              <MoreVertical size={16} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-9 z-30 w-56 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-white)] p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.();
                  }}
                  className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-ink)] transition hover:bg-[var(--qros-cream)]"
                >
                  <Pencil size={14} />
                  <span>Chỉnh sửa</span>
                </button>
                {canRevokeSessions && (
                  <button
                    type="button"
                    disabled={revokingSessions}
                    onClick={() => {
                      setMenuOpen(false);
                      onRevokeSessions?.();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {revokingSessions ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <LogOut size={14} />
                    )}
                    <span>{t('revokeAllSessions')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.();
                  }}
                  className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-bold text-[var(--qros-orange)] transition hover:bg-[var(--qros-orange)]/10"
                >
                  <Trash2 size={14} />
                  <span>Xóa nhân viên</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contact Info Pills */}
      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-center gap-2.5 rounded-[12px] bg-[var(--qros-cream)]/75 px-3 py-2 text-[var(--qros-ink)]">
          <Mail size={14} className="shrink-0 text-[var(--qros-forest)]" />
          <span className="truncate font-medium" title={staff.email}>
            {staff.email}
          </span>
        </div>

        <div className="flex items-center gap-2.5 rounded-[12px] bg-[var(--qros-cream)]/75 px-3 py-2">
          <Phone size={14} className="shrink-0 text-[var(--qros-forest)]" />
          {phoneDisplay ? (
            <span className="font-mono font-semibold text-[var(--qros-ink)]">{phoneDisplay}</span>
          ) : (
            <span className="font-medium text-[var(--qros-muted)]">Chưa có số điện thoại</span>
          )}
        </div>
      </div>

      {/* Footer: Status Badge + Edit / Revoke / Lock Notice */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--qros-line)]/75 pt-3">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-wider ${statusMeta.cls}`}
        >
          {statusMeta.label}
        </span>

        {canManage ? (
          <div className="flex items-center gap-1.5">
            {canRevokeSessions && (
              <button
                type="button"
                disabled={revokingSessions}
                onClick={onRevokeSessions}
                title={t('revokeAllSessions')}
                aria-label={`${t('revokeAllSessions')} - ${staff.fullName}`}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--qros-orange)]/40 bg-[var(--qros-white)] px-3 text-xs font-extrabold text-[var(--qros-orange)] transition hover:border-[var(--qros-orange)] hover:bg-[var(--qros-orange)]/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {revokingSessions ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <LogOut size={13} />
                )}
                <span>{t('revokeSessionsShort')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-8 items-center justify-center rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-4 text-xs font-extrabold text-[var(--qros-ink)] transition hover:border-[var(--qros-forest)] hover:bg-[var(--qros-cream)]"
            >
              Sửa
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--qros-muted)]">
            <Lock size={12} />
            <span>Chỉ Quản trị viên được thao tác</span>
          </span>
        )}
      </div>
    </article>
  );
};

export default UserCard;
