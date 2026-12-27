import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@shared/api/queryKeys.js';
import { tableService } from './tableService.js';
import { isTableSessionIdMismatch, isTerminalSessionError } from '../lib/sessionErrors.js';

export const useTableSessionQuery = (tableCode, sessionToken, options = {}) => {
  const { sig, expectedSessionId, ...queryOptions } = options;

  return useQuery({
    queryKey: queryKeys.tableSession.detail(tableCode, sessionToken, sig),
    queryFn: async () => {
      if (!tableCode) return null;

      const state = await tableService.getSessionState(tableCode, sig);
      let currentOrder = null;
      let sessionError = null;

      const sessionIdMismatch = isTableSessionIdMismatch({
        sessionToken,
        state,
        expectedSessionId,
      });

      if (sessionToken && state?.hasOpenSession && !sessionIdMismatch) {
        try {
          currentOrder = await tableService.getCurrentOrderByTableCode(tableCode, sessionToken);
        } catch (error) {
          if (!isTerminalSessionError(error)) {
            throw error;
          }

          sessionError = {
            code: error.code,
            message: error.message,
          };
        }
      }

      return {
        tableInfo: state
          ? {
              tableCode: state.tableCode,
              tableNumber: state.tableNumber,
              status: state.tableStatus,
              hasOpenSession: state.hasOpenSession,
              canStartSession: state.canStartSession,
              canOrder: state.canOrder,
              qrValid: state.qrValid !== false,
            }
          : null,
        sessionState: state,
        currentOrder,
        sessionEnded: Boolean(
          sessionToken && state && (!state.hasOpenSession || sessionIdMismatch),
        ),
        sessionError,
      };
    },
    enabled: !!tableCode,
    retry: false,
    staleTime: 15 * 1000,
    placeholderData: keepPreviousData,
    ...queryOptions,
  });
};
