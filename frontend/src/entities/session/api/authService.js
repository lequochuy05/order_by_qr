import api, { refreshAccessToken } from '@shared/api/httpClient.js';

export const authService = {
  login: async (email, password) => api.post('/auth/login', { email, password }),

  refresh: async () => refreshAccessToken(),

  logout: async (token = null) =>
    api.post(
      '/auth/logout',
      null,
      token
        ? {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        : undefined,
    ),

  forgotPassword: async (email) =>
    api.post(
      '/auth/forgot-password-email',
      { email },
      {
        skipAuth: true,
      },
    ),

  verify2fa: async (preAuthToken, otp) =>
    api.post('/auth/verify-2fa', { preAuthToken, otp }, { skipAuth: true }),

  resend2fa: async (preAuthToken) =>
    api.post('/auth/resend-2fa', { preAuthToken }, { skipAuth: true }),

  get2faStatus: async () => api.get('/auth/2fa/status'),

  setupTotp: async (currentPassword) =>
    api.post('/auth/2fa/totp/setup', { currentPassword }),

  confirmTotp: async (code) =>
    api.post('/auth/2fa/totp/confirm', { code }),

  disableTotp: async (currentPassword, code) =>
    api.post('/auth/2fa/totp/disable', { currentPassword, code }),

  resetPassword: async (token, newPassword) =>
    api.post(
      '/auth/reset-password-email',
      { token, newPassword },
      {
        skipAuth: true,
      },
    ),
};
