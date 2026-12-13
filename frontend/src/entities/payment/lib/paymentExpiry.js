import { parseBusinessDate } from '@shared/lib';

export const calculatePayosTimeLeft = (expiresAt, now = Date.now()) => {
  const expiryDate = parseBusinessDate(expiresAt);
  if (!expiryDate) return 0;
  return Math.max(0, Math.floor((expiryDate.getTime() - now) / 1000));
};
