import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@entities/session';
import { queryClient } from '@shared/api/queryClient.js';
import { useRegisterSW } from '@shared/lib/pwa.js';
import { WebSocketInvalidator } from './WebSocketInvalidator.jsx';

const Providers = ({ children }) => {
  useRegisterSW();

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster
          position="top-right"
          reverseOrder={false}
          toastOptions={{
            className: 'qros-toast',
            success: {
              className: 'qros-toast qros-toast--success',
              iconTheme: { primary: '#17482a', secondary: '#c3d62f' },
            },
            error: {
              className: 'qros-toast qros-toast--error',
              iconTheme: { primary: '#c4471a', secondary: '#ffffff' },
            },
          }}
        />
        <BrowserRouter>
          <WebSocketInvalidator />
          {children}
        </BrowserRouter>
      </AuthProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
};

export default Providers;
