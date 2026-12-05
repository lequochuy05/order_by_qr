import './customerMenuV2.css';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useParams, useSearchParams } from 'react-router-dom';

import {
  publicMenuService,
  useCustomerMenuQuery,
  useRecommendationsQuery,
} from '@entities/public-menu';
import {
  getTimeContext,
  normalizeRestaurantSettings,
  translateRecommendationReason,
} from '@features/customer-menu/lib/restaurantSettings.js';
import { selectBestActivePromotion } from '@features/customer-menu/lib/selfCheckoutHelpers.js';
import useCrossSellRecommendations from '@features/customer-menu/model/useCrossSellRecommendations.js';
import useCustomerCart from '@features/customer-menu/model/useCustomerCart.js';
import useCustomerMenuRealtime from '@features/customer-menu/model/useCustomerMenuRealtime.js';
import useCustomerMenuSession from '@features/customer-menu/model/useCustomerMenuSession.js';
import useCustomerSelfCheckout from '@features/customer-menu/model/useCustomerSelfCheckout.js';
import useFlyToCart from '@features/customer-menu/model/useFlyToCart.js';
import useRestaurantWeather from '@features/customer-menu/model/useRestaurantWeather.js';
import useSubmitCustomerOrder from '@features/customer-menu/model/useSubmitCustomerOrder.js';
import useTableServiceRequest from '@features/customer-menu/model/useTableServiceRequest.js';
import FlyingImageOverlay from '@features/customer-menu/ui/FlyingImageOverlay.jsx';
import OrderingUnavailableBanner from '@features/customer-menu/ui/OrderingUnavailableBanner.jsx';
import { useStatusModal } from '@shared/hooks/useStatusModal.js';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { ErrorBoundary, PullToRefresh } from '@shared/ui';

import CallStaffModalV2 from './CallStaffModalV2.jsx';
import CartModalV2 from './CartModalV2.jsx';
import CategoryFilterV2 from './CategoryFilterV2.jsx';
import CurrentOrderBannerV2 from './CurrentOrderBannerV2.jsx';
import CurrentOrderSheetV2 from './CurrentOrderSheetV2.jsx';
import ComboSectionV2 from './ComboSectionV2.jsx';
import CustomerMenuV2Header from './CustomerMenuV2Header.jsx';
import CustomerMenuV2Skeleton from './CustomerMenuV2Skeleton.jsx';
import FoodPatternBackground from './FoodPatternBackground.jsx';
import ItemOptionsModalV2 from './ItemOptionsModalV2.jsx';
import MenuItemGridV2 from './MenuItemGridV2.jsx';
import OrderSuccessOverlayV2 from './OrderSuccessOverlayV2.jsx';
import PromoBannerV2 from './PromoBannerV2.jsx';
import RecommendationSectionV2 from './RecommendationSectionV2.jsx';
import ShoppingCartV2 from './ShoppingCartV2.jsx';

const PAYMENT_LOCKED_MESSAGE = 'Bàn đang trong quá trình thanh toán, vui lòng liên hệ nhân viên.';

const CustomerMenuV2Content = ({ tableCode, sig, renderAiAssistant }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showCurrentOrderSheet, setShowCurrentOrderSheet] = useState(false);
  const [orderSuccessInfo, setOrderSuccessInfo] = useState(null);
  const [promoClock, setPromoClock] = useState(() => Date.now());
  const lastOrderImageRef = useRef(null);
  const { statusModal, showSuccess, showError } = useStatusModal();
  const timeContext = getTimeContext();
  const { weatherLine, isLoading: loadingWeather } = useRestaurantWeather();
  const { flyItem, cartRef, fly, clearFly } = useFlyToCart();

  useEffect(() => {
    const timer = window.setInterval(() => setPromoClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const {
    data: menuData,
    isLoading: loadingMenu,
    isError: isMenuError,
    error: menuError,
    refetch: refetchMenu,
  } = useCustomerMenuQuery();
  const restaurantSettings = normalizeRestaurantSettings(menuData?.settings);
  const closeCurrentOrderSheet = useCallback(() => setShowCurrentOrderSheet(false), []);
  const session = useCustomerMenuSession(tableCode, {
    onSessionEnded: closeCurrentOrderSheet,
    sig,
  });
  const { data: recommendationsData, refetch: refetchRecommendations } = useRecommendationsQuery(
    timeContext,
    { enabled: Boolean(menuData) && restaurantSettings.showRecommendations !== false },
  );
  const wsConnected = useCustomerMenuRealtime({
    tableCode,
    sessionToken: session.sessionToken,
  });

  const categories = menuData?.categories || [];
  const menuItems = useMemo(() => menuData?.menuItems || [], [menuData?.menuItems]);
  const combos = useMemo(() => menuData?.combos || [], [menuData?.combos]);
  const promotions = useMemo(() => menuData?.promotions || [], [menuData?.promotions]);
  const activePromotion = useMemo(
    () => selectBestActivePromotion(promotions, new Date(promoClock)),
    [promotions, promoClock],
  );
  const orderingUnavailable =
    restaurantSettings.maintenanceMode || restaurantSettings.orderingEnabled === false;
  const orderPaymentLocked = session.paymentInProgress;

  const menuItemsById = useMemo(
    () => new Map(menuItems.map((item) => [item.id, item])),
    [menuItems],
  );
  const combosById = useMemo(() => new Map(combos.map((combo) => [combo.id, combo])), [combos]);
  const hydrateRecommendationItems = useCallback(
    (items) =>
      (Array.isArray(items) ? items : [])
        .map((recommendation) => {
          const menuItem = menuItemsById.get(recommendation.id);
          return menuItem
            ? {
                ...menuItem,
                recommendationReason: translateRecommendationReason(recommendation.reason),
                recommendationType: recommendation.type,
              }
            : null;
        })
        .filter(Boolean),
    [menuItemsById],
  );
  const recommendations = useMemo(
    () =>
      restaurantSettings.showRecommendations === false
        ? []
        : hydrateRecommendationItems(recommendationsData),
    [hydrateRecommendationItems, recommendationsData, restaurantSettings.showRecommendations],
  );
  const crossSell = useCrossSellRecommendations(
    hydrateRecommendationItems,
    restaurantSettings.showRecommendations !== false,
  );
  const customerCart = useCustomerCart({
    orderingUnavailable,
    orderPaymentLocked,
    restaurantSettings,
    menuItemsById,
    combosById,
    showError,
    loadCrossSellRecommendations: crossSell.loadCrossSellRecommendations,
    paymentLockedMessage: PAYMENT_LOCKED_MESSAGE,
  });

  useEffect(() => {
    const firstItemImg = Object.values(customerCart.cart.items || {}).find((i) => i?.img)?.img;
    const firstComboImg = Object.values(customerCart.cart.combos || {}).find((c) => c?.img)?.img;
    const candidate = firstItemImg || firstComboImg;
    if (candidate) {
      lastOrderImageRef.current = candidate;
    }
  }, [customerCart.cart]);

  const handleOrderSubmittedSuccess = useCallback(
    (message) => {
      const fallbackImg = recommendations[0]?.img || menuItems[0]?.img || null;
      setOrderSuccessInfo({
        message: message || 'Đơn hàng của bạn đã được gửi đến quán.',
        imageUrl: lastOrderImageRef.current || fallbackImg,
      });
    },
    [menuItems, recommendations],
  );

  const submission = useSubmitCustomerOrder({
    tableCode,
    sessionData: session.data,
    cart: customerCart.cart,
    orderingUnavailable,
    orderPaymentLocked,
    restaurantSettings,
    paymentLockedMessage: PAYMENT_LOCKED_MESSAGE,
    ensureSessionToken: session.ensureSessionToken,
    clearSessionToken: session.clearSessionToken,
    setPaymentInProgress: session.setPaymentInProgress,
    resetCart: customerCart.resetCart,
    closeCart: () => setShowOrderModal(false),
    showSuccess: handleOrderSubmittedSuccess,
    showError,
  });
  const serviceRequest = useTableServiceRequest({
    tableCode,
    sessionToken: session.sessionToken,
    ensureSessionToken: session.ensureSessionToken,
    clearSessionToken: session.clearSessionToken,
    showSuccess,
    showError,
  });

  const handleRefresh = useCallback(async () => {
    crossSell.clearCrossSell();
    await Promise.allSettled([
      refetchMenu(),
      session.refetch(),
      refetchRecommendations(),
      tableCode && session.sessionToken ? serviceRequest.refetch() : Promise.resolve(),
    ]);
  }, [crossSell, refetchMenu, refetchRecommendations, serviceRequest, session, tableCode]);

  const handleRequestPayment = useCallback(async () => {
    if (!tableCode || !session.sessionToken) return;
    try {
      await publicMenuService.requestPayment(tableCode, session.sessionToken);
      session.setPaymentInProgress(true);
      await session.refetch();
      showSuccess('Đã gửi yêu cầu thanh toán. Nhân viên sẽ tới bàn của bạn ngay!');
    } catch (err) {
      showError(buildErrorMessage(err, { includeDetails: false }));
      throw err;
    }
  }, [session, showSuccess, showError, tableCode]);

  const currentOrder = session.data?.currentOrder;
  const handleSelfCheckoutSuccess = useCallback(async () => {
    showSuccess('Thanh toán thành công! Cảm ơn quý khách đã dùng bữa.');
    await Promise.allSettled([session.refetch(), refetchMenu()]);
  }, [refetchMenu, session, showSuccess]);

  const selfCheckout = useCustomerSelfCheckout({
    tableCode,
    sessionToken: session.sessionToken,
    order: currentOrder,
    activePromotion,
    restaurantSettings,
    onPaymentSuccess: handleSelfCheckoutSuccess,
  });

  const handleAddAiSuggestion = useCallback(
    (suggestion) => {
      if (!suggestion) return false;
      if (suggestion.type === 'COMBO') {
        const liveCombo = combosById.get(suggestion.id);
        if (!liveCombo || liveCombo.available === false) {
          showError('Combo này hiện không còn khả dụng.', 'Tạm ngưng phục vụ');
          return false;
        }
        const currentQty = customerCart.cart.combos[liveCombo.id]?.qty || 0;
        const deltaQty = suggestion.quantity > 0 ? suggestion.quantity : 1;
        customerCart.handleAddToCart(liveCombo, currentQty + deltaQty, true, false);
        return true;
      }

      const liveItem = menuItemsById.get(suggestion.id);
      if (!liveItem || liveItem.available === false) {
        showError('Món này hiện đã hết nguyên liệu hoặc tạm ngưng.', 'Tạm ngưng phục vụ');
        return false;
      }
      const needsOptions = Boolean(liveItem.itemOptions?.length || suggestion.hasOptions);
      if (needsOptions) {
        customerCart.handleAddToCart(liveItem, 1, false, true);
        return true;
      }
      const currentQty = customerCart.cart.items[liveItem.id]?.qty || 0;
      const deltaQty = suggestion.quantity > 0 ? suggestion.quantity : 1;
      customerCart.handleAddToCart(liveItem, currentQty + deltaQty, false, false);
      return true;
    },
    [combosById, customerCart, menuItemsById, showError],
  );

  const getAiSuggestionCartQty = useCallback(
    (suggestion) => {
      if (!suggestion) return 0;
      if (suggestion.type === 'COMBO') {
        return customerCart.cart.combos[suggestion.id]?.qty || 0;
      }
      return customerCart.getCartItemQty({ id: suggestion.id });
    },
    [customerCart],
  );

  const cartItemCount = useMemo(() => {
    const itemsQty = Object.values(customerCart.cart.items).reduce(
      (sum, item) => sum + item.qty,
      0,
    );
    const combosQty = Object.values(customerCart.cart.combos).reduce(
      (sum, combo) => sum + combo.qty,
      0,
    );
    return itemsQty + combosQty;
  }, [customerCart.cart]);

  const aiOrderBridge = useMemo(
    () => ({
      onAddSuggestion: handleAddAiSuggestion,
      getSuggestionCartQty: getAiSuggestionCartQty,
      onOpenCart: () => setShowOrderModal(true),
      cartItemCount,
      orderingBlocked: orderingUnavailable || orderPaymentLocked,
      orderingBlockReason: orderPaymentLocked
        ? PAYMENT_LOCKED_MESSAGE
        : orderingUnavailable
          ? restaurantSettings.maintenanceMode
            ? 'Quán đang bảo trì, tạm ngưng đặt món.'
            : 'Quán đang tạm ngưng nhận đơn mới.'
          : '',
    }),
    [
      cartItemCount,
      getAiSuggestionCartQty,
      handleAddAiSuggestion,
      orderPaymentLocked,
      orderingUnavailable,
      restaurantSettings.maintenanceMode,
    ],
  );

  const displayItems =
    selectedCategory === 'all'
      ? menuItems
      : menuItems.filter((item) => item.category?.id === parseInt(selectedCategory));

  if (loadingMenu || session.isLoading) return <CustomerMenuV2Skeleton />;

  if (isMenuError) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className="qros-menu-v2 relative flex h-dvh min-h-dvh flex-col items-center justify-center bg-[#FBF5E6] p-8 text-center">
          <FoodPatternBackground
            strokeColor={isDarkMode ? 'rgba(228, 227, 196, 0.14)' : '#E4E3C4'}
          />
          <div className="relative z-10 flex flex-col items-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FDECEA] text-[#C4471A]">
              <WifiOff size={32} />
            </div>
            <h2 className="qros-v2-condensed qros-v2-section-title text-[24px] uppercase text-[#17482A]">
              Không thể tải thực đơn
            </h2>
            <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-[#55624F]">
              {menuError?.message || 'Đã có lỗi xảy ra khi kết nối đến máy chủ. Vui lòng thử lại.'}
            </p>
            <button
              type="button"
              onClick={() => handleRefresh()}
              className="mt-6 min-h-[44px] cursor-pointer rounded-full bg-[#C4471A] px-6 py-3 text-[13px] font-bold uppercase tracking-wider text-white transition-transform active:scale-95"
            >
              Tải lại menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="qros-menu-v2 relative flex h-dvh min-h-dvh justify-center overflow-hidden bg-[#EFE8D5] dark:bg-[#08170E]">
        <div className="qros-v2-surface-canvas safe-left safe-right relative z-10 flex h-dvh min-h-0 w-full max-w-[430px] md:max-w-[390px] flex-col overflow-hidden bg-[#FBF5E6] shadow-2xl">
          <PullToRefresh
            className="flex-1"
            contentClassName="qros-v2-no-scrollbar"
            onRefresh={handleRefresh}
            disabled={
              showOrderModal ||
              showCurrentOrderSheet ||
              Boolean(orderSuccessInfo) ||
              statusModal.isOpen ||
              Boolean(customerCart.selectedItemForOptions) ||
              serviceRequest.isOpen
            }
          >
            {/* Inner wrapper expands to full scrollable content height; single FoodPatternBackground at z-[1] sits cleanly above both cream surface and white recommendation band (z-0), below content (z-[2]) */}
            <div className="qros-v2-surface-canvas relative min-h-full bg-[#FBF5E6] pb-[calc(8.5rem+var(--safe-area-inset-bottom))]">
              <FoodPatternBackground
                className="z-[1]"
                strokeColor={isDarkMode ? 'rgba(228, 227, 196, 0.14)' : '#E4E3C4'}
              />

              <div>
                <CustomerMenuV2Header
                  restaurantSettings={restaurantSettings}
                  tableNumber={
                    session.data?.tableInfo?.tableNumber ?? session.data?.sessionState?.displayName
                  }
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={() => setIsDarkMode((current) => !current)}
                  wsConnected={wsConnected}
                  weatherLine={weatherLine}
                  loadingWeather={loadingWeather}
                  onCallStaff={serviceRequest.openModal}
                  openServiceRequestCount={serviceRequest.openCount}
                  canCallStaff={session.data?.tableInfo?.status !== 'INACTIVE'}
                />

                {currentOrder && (
                  <div className="sticky top-0 z-40 border-b border-[#E8DFC8] bg-[#FBF5E6]/95 px-[16px] py-2 backdrop-blur-md dark:border-[#28563A] dark:bg-[#0D2416]/95">
                    <CurrentOrderBannerV2
                      order={currentOrder}
                      activePromotion={activePromotion}
                      restaurantSettings={restaurantSettings}
                      onClick={() => setShowCurrentOrderSheet(true)}
                    />
                  </div>
                )}

                {orderingUnavailable && (
                  <div className="relative z-[2]">
                    <OrderingUnavailableBanner
                      maintenanceMode={restaurantSettings.maintenanceMode}
                    />
                  </div>
                )}

                <PromoBannerV2 promotion={activePromotion} />

                <CategoryFilterV2
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  hasTopBanner={Boolean(activePromotion)}
                />

                {restaurantSettings.showCombos !== false && (
                  <ComboSectionV2
                    combos={combos}
                    cart={customerCart.cart}
                    onAddToCart={customerCart.handleAddToCart}
                    onFly={fly}
                  />
                )}

                <RecommendationSectionV2
                  recommendations={recommendations}
                  selectedCategory={selectedCategory}
                  timeContext={timeContext}
                  getCartItemQty={customerCart.getCartItemQty}
                  onAddToCart={customerCart.handleAddToCart}
                  onFly={fly}
                />

                <MenuItemGridV2
                  items={displayItems}
                  getCartItemQty={customerCart.getCartItemQty}
                  onAddToCart={customerCart.handleAddToCart}
                  onFly={fly}
                />
              </div>
            </div>
          </PullToRefresh>

        <ShoppingCartV2
          ref={cartRef}
          cart={customerCart.cart}
          onOpenCart={() => setShowOrderModal(true)}
        />
        <CartModalV2
          isOpen={showOrderModal}
          onClose={() => setShowOrderModal(false)}
          cart={customerCart.cart}
          tableNumber={
            session.data?.tableInfo?.tableNumber ?? session.data?.sessionState?.displayName
          }
          activePromotion={activePromotion}
          restaurantSettings={restaurantSettings}
          handleUpdateCartItemQty={customerCart.handleUpdateCartItemQty}
          handleUpdateCartComboQty={customerCart.handleUpdateCartComboQty}
          handleUpdateNote={customerCart.handleUpdateNote}
          crossSellItems={crossSell.crossSellItems}
          setCrossSellItems={crossSell.setCrossSellItems}
          handleAddToCart={customerCart.handleAddToCart}
          getCartItemQty={customerCart.getCartItemQty}
          calculateTotal={customerCart.calculateTotal}
          isSubmitting={submission.isSubmitting}
          orderingBlocked={orderPaymentLocked}
          orderingBlockMessage={PAYMENT_LOCKED_MESSAGE}
          handleSubmitOrder={submission.handleSubmitOrder}
        />
        <ItemOptionsModalV2
          key={customerCart.selectedItemForOptions?.id || 'closed'}
          item={customerCart.selectedItemForOptions}
          isOpen={Boolean(customerCart.selectedItemForOptions)}
          onClose={() => customerCart.setSelectedItemForOptions(null)}
          onConfirm={customerCart.handleAddWithOptions}
          onError={showError}
          onFly={fly}
        />
        {restaurantSettings.enableAiAssistant !== false &&
          renderAiAssistant &&
          renderAiAssistant(
            showOrderModal ||
              showCurrentOrderSheet ||
              Boolean(orderSuccessInfo) ||
              statusModal.isOpen ||
              Boolean(customerCart.selectedItemForOptions) ||
              serviceRequest.isOpen,
            aiOrderBridge,
          )}
        <CallStaffModalV2
          isOpen={serviceRequest.isOpen}
          onClose={serviceRequest.closeModal}
          selectedReason={serviceRequest.selectedReason}
          onSelectReason={serviceRequest.selectReason}
          note={serviceRequest.note}
          onChangeNote={serviceRequest.setNote}
          validationError={serviceRequest.validationError}
          openRequests={serviceRequest.openRequests}
          recentClosedRequests={serviceRequest.recentClosedRequests}
          activeReasons={serviceRequest.activeReasons}
          openCount={serviceRequest.openCount}
          maxOpenRequests={serviceRequest.maxOpenRequests}
          cooldownSeconds={serviceRequest.cooldownSeconds}
          isSubmitting={serviceRequest.isSubmitting}
          cancellingId={serviceRequest.cancellingId}
          wsConnected={wsConnected}
          onSubmit={serviceRequest.handleSubmit}
          onCancelRequest={serviceRequest.handleCancelRequest}
        />
        <CurrentOrderSheetV2
          isOpen={showCurrentOrderSheet}
          order={currentOrder}
          checkout={selfCheckout}
          onClose={closeCurrentOrderSheet}
          onRequestPayment={handleRequestPayment}
          tableStatus={session.data?.tableInfo?.status}
          tableCode={tableCode}
          restaurantSettings={restaurantSettings}
        />
        <OrderSuccessOverlayV2
          key={orderSuccessInfo ? 'open' : 'closed'}
          isOpen={Boolean(orderSuccessInfo)}
          message={orderSuccessInfo?.message}
          imageUrl={orderSuccessInfo?.imageUrl}
          onClose={() => setOrderSuccessInfo(null)}
        />
        {flyItem && <FlyingImageOverlay item={flyItem} onEnd={clearFly} />}
        </div>
      </div>
    </div>
  );
};

const CustomerMenuV2Route = ({ renderAiAssistant }) => {
  const { tableCode: routeTableCode } = useParams();
  const [searchParams] = useSearchParams();
  const tableCode = routeTableCode || searchParams.get('tableCode');
  const sig = searchParams.get('sig');

  return (
    <CustomerMenuV2Content
      key={tableCode || 'no-table'}
      tableCode={tableCode}
      sig={sig}
      renderAiAssistant={renderAiAssistant}
    />
  );
};

const CustomerMenuV2 = ({ renderAiAssistant }) => (
  <ErrorBoundary fullScreen>
    <CustomerMenuV2Route renderAiAssistant={renderAiAssistant} />
  </ErrorBoundary>
);

export default CustomerMenuV2;
