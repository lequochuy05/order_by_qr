import api from '@shared/api/httpClient.js';
import { normalizePage } from '@shared/lib/pagination.js';

export const subscriptionService = {
  getCurrent: () => api.get('/subscription/current'),
  getPlans: () => api.get('/subscription/plans'),
  getInvoices: async ({ page = 0, size = 20 } = {}) => {
    const data = await api.get('/subscription/invoices', { params: { page, size } });
    return normalizePage(data, page, size);
  },
  activateTrial: () => api.post('/subscription/trial'),
  createCheckout: ({ billingCycle, returnPath = '/admin/billing', idempotencyKey }) =>
    api.post(
      '/subscription/checkout',
      { billingCycle, returnPath },
      idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
    ),
  syncInvoice: (invoiceId) => api.post(`/subscription/invoices/${invoiceId}/sync`),
  cancelInvoice: (invoiceId) => api.post(`/subscription/invoices/${invoiceId}/cancel`),
};
