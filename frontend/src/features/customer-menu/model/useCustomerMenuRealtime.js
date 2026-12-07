import { useEffect, useRef, useState } from 'react';

import { queryClient } from '@shared/api/queryClient.js';
import { queryKeys } from '@shared/api/queryKeys.js';
import { useWebSocket } from '@shared/hooks/useWebSocket.js';
import { publicWsService } from '@shared/lib/websocket.js';

const TABLE_UPDATE_COALESCE_MS = 250;

const useCustomerMenuRealtime = ({ tableCode, sessionToken, sig }) => {
  const [wsConnected, setWsConnected] = useState(() => publicWsService.isConnected());
  const refreshTimerRef = useRef(null);

  // H2 fix: Connect unconditionally so wsConnected is accurate for ALL customers,
  // not just those who already have a sessionToken. Without this, 100% of new
  // visitors see the "Ngoại tuyến" badge even when the server is reachable.
  useEffect(() => {
    publicWsService.connect();
  }, []);

  useEffect(
    () => () => {
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    },
    [],
  );

  useWebSocket(
    tableCode ? '/topic/tables' : null,
    (message) => {
      if (message?.event === 'SERVICE_REQUEST_UPDATED') {
        if (sessionToken) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.serviceRequests.customer(tableCode),
          });
        }
        return;
      }

      const isPaymentSuccess = message?.event === 'PAYMENT_SUCCESS';
      const isUpdated = message === 'UPDATED' || message?.event === 'UPDATED';
      if (!isPaymentSuccess && !isUpdated) {
        return;
      }

      const queryKey = queryKeys.tableSession.detail(tableCode, sessionToken, sig);
      const invalidateSession = () => {
        queryClient.invalidateQueries({ queryKey, exact: true });
        if (sessionToken) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.serviceRequests.customer(tableCode),
          });
        }
      };

      if (isPaymentSuccess) {
        if (refreshTimerRef.current) {
          window.clearTimeout(refreshTimerRef.current);
          refreshTimerRef.current = null;
        }
        invalidateSession();
        return;
      }

      if (refreshTimerRef.current) return;
      refreshTimerRef.current = window.setTimeout(() => {
        refreshTimerRef.current = null;
        invalidateSession();
      }, TABLE_UPDATE_COALESCE_MS);
    },
    { scope: 'public' },
  );

  useWebSocket(
    '/topic/menu',
    (message) => {
      if (message !== 'UPDATED' && (typeof message !== 'object' || message === null)) return;
      queryClient.invalidateQueries({ queryKey: queryKeys.menu.customer });
      if (tableCode && sessionToken) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.tableSession.detail(tableCode, sessionToken, sig),
          exact: true,
        });
      }
    },
    { scope: 'public' },
  );

  useEffect(() => {
    return publicWsService.addConnectListener((connected) => {
      setWsConnected(connected);
    });
  }, []);

  return wsConnected;
};

export default useCustomerMenuRealtime;
