export const canManageStaff = (currentUser, staff) => {
  if (!currentUser || !staff) return false;
  const isManager = currentUser.role === 'MANAGER';
  const isPrivilegedTarget = staff.role === 'ADMIN' || staff.role === 'MANAGER';
  return !(isManager && isPrivilegedTarget);
};

export const canRevokeStaffSessions = (currentUser, staff) => {
  if (!currentUser || !staff) return false;
  if (currentUser.role !== 'ADMIN') return false;
  if (staff.id == null) return false;
  const isSelf =
    currentUser.userId != null && String(staff.id) === String(currentUser.userId);
  return !isSelf;
};
