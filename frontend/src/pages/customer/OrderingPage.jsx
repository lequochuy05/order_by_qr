import { CustomerMenuV2 } from '@features/customer-menu';
import { AiChatAssistantV2 } from '@features/ai-assistant';
import { useSettingsStore } from '@entities/settings';
import ErrorBoundary from '@shared/ui/ErrorBoundary.jsx';

export default function OrderingPage() {
  const aiCustomerAssistantEnabled = useSettingsStore(
    (state) => state.settings.aiCustomerAssistantEnabled !== false,
  );

  return (
    <CustomerMenuV2
      renderAiAssistant={(hidden, orderBridge) =>
        aiCustomerAssistantEnabled ? (
          // ErrorBoundary riêng để crash AI (Web Speech API, streaming, v.v.)
          // không làm sập toàn bộ trang menu đặt món của khách hàng
          <ErrorBoundary fallbackComponent={() => null}>
            <AiChatAssistantV2 hidden={hidden} orderBridge={orderBridge} />
          </ErrorBoundary>
        ) : null
      }
    />
  );
}
