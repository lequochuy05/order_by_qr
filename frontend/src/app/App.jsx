import AppRouter from './router.jsx';
import Providers from './providers.jsx';
import { ErrorBoundary, GlobalConfirmModal, GlobalStatusModal, OfflineIndicator } from '@shared/ui';

function App() {
  return (
    <ErrorBoundary fullScreen>
      <Providers>
        <OfflineIndicator />
        <AppRouter />
        <GlobalStatusModal />
        <GlobalConfirmModal />
      </Providers>
    </ErrorBoundary>
  );
}

export default App;
