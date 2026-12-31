import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Loader2,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  User as UserIcon,
  Users,
  UtensilsCrossed,
} from 'lucide-react';

import { useConfirmModal } from '@shared/hooks/useConfirmModal.js';
import { useCrudModal } from '@shared/hooks/useCrudModal.js';
import { authService, useAuth } from '@entities/session';
import { useTranslation } from '@shared/lib/i18n';

import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useUpdateUserMutation,
  useUploadUserAvatarMutation,
  useUserPageQuery,
} from '@entities/user';

import { EmptyState } from '@shared/ui';
import UserCard from './UserCard';
import UserModal from './UserModal';
import { canRevokeStaffSessions } from '../lib/staffPermissions.js';
import { formatNumber, normalizeSearchText } from '@shared/lib';
import { showErrorToast, showSuccessToast } from '@shared/lib/toast.js';

const ROLE_GROUPS = [
  {
    key: 'ADMIN',
    label: 'Quản trị viên',
    subtitle: 'Toàn quyền hệ thống',
    icon: Shield,
    iconBgClass: 'bg-[var(--qros-orange)] text-white',
    scopes: ['Tất cả trang', 'Gói dịch vụ', 'Cài đặt'],
  },
  {
    key: 'MANAGER',
    label: 'Quản lý',
    subtitle: 'Điều hành thực đơn, báo cáo và đội ngũ',
    icon: ShieldCheck,
    iconBgClass: 'bg-[var(--qros-forest)] text-[var(--qros-lime)]',
    scopes: ['Thực đơn', 'Thống kê', 'Nhân viên'],
  },
  {
    key: 'CASHIER',
    label: 'Thu ngân',
    subtitle: 'Thu tiền và tra cứu hóa đơn',
    icon: CreditCard,
    iconBgClass: 'bg-[var(--qros-lime)] text-[var(--qros-forest)]',
    scopes: ['Đơn mang về', 'Quản lý bàn', 'Lịch sử đơn'],
  },
  {
    key: 'CHEF',
    label: 'Bếp',
    subtitle: 'Chế biến món và quản lý kho',
    icon: UtensilsCrossed,
    iconBgClass: 'bg-[var(--qros-orange)]/15 text-[var(--qros-orange)]',
    scopes: ['Nhà bếp', 'Kho'],
  },
  {
    key: 'STAFF',
    label: 'Nhân viên',
    subtitle: 'Phục vụ bàn và đơn mang về',
    icon: UserIcon,
    iconBgClass: 'bg-[var(--qros-cream)] text-[var(--qros-ink)] border border-[var(--qros-line)]',
    scopes: ['Quản lý bàn', 'Yêu cầu bàn', 'Đơn mang về'],
  },
];

const StaffManager = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [revokingSessionsId, setRevokingSessionsId] = useState(null);

  const crud = useCrudModal();
  const { confirm } = useConfirmModal();
  const { user, updateUser } = useAuth();
  const { t } = useTranslation('staffs');

  const { data: staffData, isFetching: loading } = useUserPageQuery({
    page: 0,
    size: 100,
  });

  const allStaffs = useMemo(() => staffData?.content || [], [staffData]);

  const { mutateAsync: createUser } = useCreateUserMutation();
  const { mutateAsync: updateUserMut } = useUpdateUserMutation();
  const { mutateAsync: uploadAvatar } = useUploadUserAvatarMutation();
  const { mutateAsync: deleteUser } = useDeleteUserMutation();

  const searchFilteredStaffs = useMemo(() => {
    const query = normalizeSearchText(searchTerm || '').trim();
    if (!query) return allStaffs;
    return allStaffs.filter((staff) => {
      const name = normalizeSearchText(staff.fullName || '');
      const email = normalizeSearchText(staff.email || '');
      const phone = normalizeSearchText(staff.phone || '');
      return name.includes(query) || email.includes(query) || phone.includes(query);
    });
  }, [allStaffs, searchTerm]);

  const statusCounts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    let banned = 0;
    for (const s of searchFilteredStaffs) {
      if (s.status === 'ACTIVE') active += 1;
      else if (s.status === 'BANNED') banned += 1;
      else inactive += 1;
    }
    return {
      ALL: searchFilteredStaffs.length,
      ACTIVE: active,
      INACTIVE: inactive,
      BANNED: banned,
    };
  }, [searchFilteredStaffs]);

  const statusFilteredStaffs = useMemo(() => {
    if (statusFilter === 'ALL') return searchFilteredStaffs;
    return searchFilteredStaffs.filter((s) => s.status === statusFilter);
  }, [searchFilteredStaffs, statusFilter]);

  const roleCounts = useMemo(() => {
    const counts = {
      ALL: statusFilteredStaffs.length,
      ADMIN: 0,
      MANAGER: 0,
      CASHIER: 0,
      CHEF: 0,
      STAFF: 0,
    };
    for (const s of statusFilteredStaffs) {
      if (Object.hasOwn(counts, s.role)) {
        counts[s.role] += 1;
      } else {
        counts.STAFF += 1;
      }
    }
    return counts;
  }, [statusFilteredStaffs]);

  const groupedSections = useMemo(() => {
    return ROLE_GROUPS.filter((group) => roleFilter === 'ALL' || group.key === roleFilter)
      .map((group) => ({
        ...group,
        items: statusFilteredStaffs.filter((s) =>
          group.key === 'STAFF'
            ? !['ADMIN', 'MANAGER', 'CASHIER', 'CHEF'].includes(s.role)
            : s.role === group.key,
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [roleFilter, statusFilteredStaffs]);

  const statusChips = [
    { id: 'ALL', label: 'Tất cả trạng thái', count: statusCounts.ALL },
    { id: 'ACTIVE', label: 'Hoạt động', count: statusCounts.ACTIVE },
    { id: 'INACTIVE', label: 'Ngừng hoạt động', count: statusCounts.INACTIVE },
    { id: 'BANNED', label: 'Đã khóa', count: statusCounts.BANNED },
  ];

  // Submit
  const handleSubmit = async (formData, selectedFile) => {
    try {
      const payload = { ...formData };

      if (!payload.phone || payload.phone.trim() === '') {
        payload.phone = null;
      }

      if (!payload.id) {
        delete payload.id;
      }

      if (!payload.password) {
        payload.password = null;
      }

      payload.email = payload.email?.trim();
      payload.fullName = payload.fullName?.trim();

      let result;
      let actionType = '';

      if (formData.id) {
        result = await updateUserMut({ id: formData.id, data: payload });
        actionType = 'Cập nhật';
      } else {
        result = await createUser(payload);
        actionType = 'Thêm';
      }

      let avatarResult = null;
      if (selectedFile) {
        try {
          avatarResult = await uploadAvatar({ id: result.id, file: selectedFile });
        } catch (avatarError) {
          console.error('Error uploading avatar:', avatarError);
          crud.setEditingItem(result);
          showErrorToast(
            'Đã lưu thông tin nhân viên, nhưng chưa tải được avatar. Vui lòng thử lại.',
          );
          return;
        }
      }

      const savedStaff = avatarResult || result;
      if (formData.id && user?.userId && formData.id === user.userId) {
        updateUser({
          fullName: savedStaff.fullName,
          role: savedStaff.role,
          avatarUrl: savedStaff.avatarUrl,
        });
      }

      crud.close();
      showSuccessToast(`${actionType} nhân viên "${savedStaff.fullName}" thành công!`);
    } catch (err) {
      console.error('Error saving staff:', err);
      const errorMsg = err.message || '';

      const newErrors = {};
      if (err?.code === 'EMAIL_EXISTS' || errorMsg.includes('Email already exists')) {
        newErrors.email = 'Email này đã tồn tại.';
      } else if (err?.code === 'PHONE_EXISTS' || errorMsg.includes('Phone number already exists')) {
        newErrors.phone = 'Số điện thoại này đã tồn tại.';
      }

      if (Object.keys(newErrors).length > 0) {
        crud.setFormErrors(newErrors);
      } else {
        showErrorToast(err);
      }
    }
  };

  // Xóa
  const handleDelete = async (id) => {
    if (crud.deletingId) return;
    const confirmed = await confirm('Xóa nhân viên', 'Bạn có chắc chắn muốn xóa nhân viên này?');
    if (!confirmed) return;
    crud.setDeletingId(id);
    try {
      await deleteUser(id);
      showSuccessToast('Đã xóa nhân viên thành công!');
    } catch (err) {
      showErrorToast(err);
    } finally {
      crud.setDeletingId(null);
    }
  };

  // Thu hồi toàn bộ phiên đăng nhập (chỉ ADMIN, không áp dụng cho chính mình)
  const handleRevokeSessions = async (staff) => {
    if (!canRevokeStaffSessions(user, staff) || revokingSessionsId) return;
    const displayName = staff.fullName || staff.email || '';
    const confirmed = await confirm(
      t('revokeSessionsConfirmTitle'),
      t('revokeSessionsConfirmMessage').replace('{name}', displayName),
    );
    if (!confirmed) return;
    setRevokingSessionsId(staff.id);
    try {
      await authService.revokeUserSessions(staff.id);
      showSuccessToast(t('revokeSessionsSuccess').replace('{name}', displayName));
    } catch (err) {
      showErrorToast(err);
    } finally {
      setRevokingSessionsId(null);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4 animate-fade-in-up text-[var(--qros-ink)]">
      {/* Header Tray */}
      <section className="qros-admin-tray qros-tk-ph">
        <div className="qros-tk-ph-title-group">
          <p className="qros-tk-ph-sc">Nhân sự &amp; phân quyền</p>
          <h1>Quản lý nhân viên</h1>
        </div>
        <button
          type="button"
          onClick={() => crud.openCreate()}
          className="qros-admin-btn-pri w-full justify-center sm:w-auto"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Thêm nhân viên</span>
        </button>
      </section>

      {/* Search + Status Filter Chips */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="group relative w-full md:max-w-[280px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)] transition-colors group-focus-within:text-[var(--qros-orange)]"
            size={15}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm tên, email, sđt..."
            className="h-10 w-full rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] pl-9 pr-4 text-xs font-semibold text-[var(--qros-ink)] outline-none transition placeholder:text-[var(--qros-muted)] focus:border-[var(--qros-forest)]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {statusChips.map((chip) => {
            const isSelected = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={`qros-tk-chip !min-h-[38px] shrink-0 !px-4 !text-[14px] ${
                  isSelected ? 'on' : ''
                }`}
              >
                <span>{chip.label}</span>
                <span>·</span>
                <span>{formatNumber(chip.count)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Role Summary Filter Strip */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible">
        <button
          type="button"
          onClick={() => setRoleFilter('ALL')}
          className={`flex min-w-[148px] shrink-0 items-center gap-3 rounded-[20px] border p-3 text-left transition lg:min-w-0 ${
            roleFilter === 'ALL'
              ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
              : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/45'
          }`}
        >
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] ${
              roleFilter === 'ALL'
                ? 'bg-[var(--qros-cream)] text-[var(--qros-forest)]'
                : 'bg-[var(--qros-cream)] text-[var(--qros-ink)]'
            }`}
          >
            <UserIcon size={18} />
          </div>
          <div className="min-w-0">
            <div
              className={`font-['Anton'] text-xl leading-none ${
                roleFilter === 'ALL' ? 'text-[var(--qros-lime)]' : 'text-[var(--qros-ink)]'
              }`}
            >
              {formatNumber(roleCounts.ALL)}
            </div>
            <div className="mt-1 text-xs font-bold leading-tight">Tất cả nhân sự</div>
          </div>
        </button>

        {ROLE_GROUPS.map((group) => {
          const Icon = group.icon;
          const isSelected = roleFilter === group.key;
          return (
            <button
              key={group.key}
              type="button"
              onClick={() => setRoleFilter((prev) => (prev === group.key ? 'ALL' : group.key))}
              className={`flex min-w-[148px] shrink-0 items-center gap-3 rounded-[20px] border p-3 text-left transition lg:min-w-0 ${
                isSelected
                  ? 'border-[var(--qros-forest)] bg-[var(--qros-forest)] text-white shadow-xs'
                  : 'border-[var(--qros-line)] bg-[var(--qros-white)] text-[var(--qros-ink)] hover:border-[var(--qros-forest)]/45'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] ${group.iconBgClass}`}
              >
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <div
                  className={`font-['Anton'] text-xl leading-none ${
                    isSelected ? 'text-[var(--qros-lime)]' : 'text-[var(--qros-ink)]'
                  }`}
                >
                  {formatNumber(roleCounts[group.key])}
                </div>
                <div className="mt-1 text-xs font-bold leading-tight">{group.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Role-Grouped Staff Sections */}
      {loading && allStaffs.length === 0 ? (
        <div className="qros-admin-tray flex justify-center p-20">
          <Loader2 className="animate-spin text-[var(--qros-orange)]" size={40} />
        </div>
      ) : groupedSections.length > 0 ? (
        <div className="space-y-6 pt-1">
          {groupedSections.map((group) => {
            const Icon = group.icon;
            return (
              <section key={group.key} className="space-y-3">
                {/* Group Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] shadow-xs ${group.iconBgClass}`}
                    >
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-['Anton'] text-xl uppercase tracking-wide text-[var(--qros-forest)]">
                          {group.label}
                        </h2>
                        <span className="inline-flex h-5 min-w-[24px] items-center justify-center rounded-full bg-[var(--qros-lime)] px-2 text-xs font-black text-[var(--qros-forest)]">
                          {formatNumber(group.items.length)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold italic text-[var(--qros-orange)]">
                        {group.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Permission Scope Badges */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {group.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full border border-[var(--qros-line)] bg-[var(--qros-white)] px-3 py-1 text-[11px] font-bold text-[var(--qros-forest)] shadow-2xs"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Staff Cards Grid */}
                <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {group.items.map((staff) => (
                    <UserCard
                      key={staff.id}
                      staff={staff}
                      onEdit={() => crud.openEdit(staff)}
                      onDelete={() => handleDelete(staff.id)}
                      onRevokeSessions={() => handleRevokeSessions(staff)}
                      revokingSessions={revokingSessionsId === staff.id}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={Users} message="Không tìm thấy nhân viên phù hợp hoặc chưa có dữ liệu." />
      )}

      {/* Modal Thêm/Sửa */}
      <UserModal
        key={crud.isOpen ? crud.editingItem?.id || 'new' : 'closed'}
        isOpen={crud.isOpen}
        onClose={crud.close}
        data={crud.editingItem}
        onSubmit={handleSubmit}
        errors={crud.formErrors}
        setErrors={crud.setFormErrors}
      />
    </div>
  );
};

export default StaffManager;
