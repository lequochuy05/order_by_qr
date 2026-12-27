import './customerMenu.css';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

import {
  publicMenuService,
  useCustomerMenuQuery,
  useRecommendationsQuery,
} from '@entities/public-menu';
import {
  filterCustomerMenuItems,
  resolveCustomerOrderingBlock,
} from '@features/customer-menu/lib/menuFilterHelpers.js';
import {
  getTimeContext,
  normalizeRestaurantSettings,
  translateRecommendationReason,
} from '@features/customer-menu/lib/restaurantSettings.js';
import { selectBestActivePromotion } from '@features/customer-menu/lib/selfCheckoutHelpers.js';
import useCrossSellRecommendations from '@features/customer-menu/model/useCrossSellRecommendations.js';
import useCustomerAiOrderBridge from '@features/customer-menu/model/useCustomerAiOrderBridge.js';
import useCustomerCart from '@features/customer-menu/model/useCustomerCart.js';
import useCustomerMenuRealtime from '@features/customer-menu/model/useCustomerMenuRealtime.js';
import useCustomerMenuSession from '@features/customer-menu/model/useCustomerMenuSession.js';
import useCustomerSelfCheckout from '@features/customer-menu/model/useCustomerSelfCheckout.js';
import useFlyToCart from '@features/customer-menu/model/useFlyToCart.js';
import useRestaurantWeather from '@features/customer-menu/model/useRestaurantWeather.js';
import useSubmitCustomerOrder from '@features/customer-menu/model/useSubmitCustomerOrder.js';
import useTableServiceRequest from '@features/customer-menu/model/useTableServiceRequest.js';
import OrderingUnavailableBanner from '@features/customer-menu/ui/OrderingUnavailableBanner.jsx';
import { useAdminPreferences, readAdminPreferences } from '@shared/hooks/useAdminPreferences.js';
import { useStatusModal } from '@shared/hooks/useStatusModal.js';
import { buildErrorMessage } from '@shared/lib/errorMessages.js';
import { useTranslation } from '@shared/lib/i18n';
import { ErrorBoundary, PullToRefresh } from '@shared/ui';

import CategoryFilter from './CategoryFilter.jsx';
import ComboSection from './ComboSection.jsx';
import CurrentOrderBanner from './CurrentOrderBanner.jsx';
import CustomerMenuErrorState from './CustomerMenuErrorState.jsx';
import CustomerMenuHeader from './CustomerMenuHeader.jsx';
import CustomerMenuOverlays from './CustomerMenuOverlays.jsx';
import CustomerMenuSkeleton from './CustomerMenuSkeleton.jsx';
import FoodPatternBackground from './FoodPatternBackground.jsx';
import MenuItemGrid from './MenuItemGrid.jsx';
import PromoBanner from './PromoBanner.jsx';
import RecommendationSection from './RecommendationSection.jsx';

const PAYMENT_LOCKED_MESSAGE = 'Bàn đang trong quá trình thanh toán, vui lòng liên hệ nhân viên.';

const CustomerMenuContent = ({ tableCode, sig, renderAiAssistant }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showCurrentOrderSheet, setShowCurrentOrderSheet] = useState(false);
  const [orderSuccessInfo, setOrderSuccessInfo] = useState(null);
  const [promoClock, setPromoClock] = useState(() => Date.now());
  const lastOrderImageRef = useRef(null);
  const { statusModal, showSuccess, showError } = useStatusModal();
  const { language } = useTranslation('customerMenu');
  const [, setAdminPreferences] = useAdminPreferences();
  const handleToggleLanguage = useCallback(() => {
    setAdminPreferences((prev) => ({
      ...prev,
      language: prev?.language === 'en' ? 'vi' : 'en',
    }));
  }, [setAdminPreferences]);
  const timeContext = getTimeContext();
  const { flyItem, cartRef, fly, clearFly } = useFlyToCart();

  useEffect(() => {
    const timer = window.setInterval(() => setPromoClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    document.documentElement.classList.toggle('dark', isDarkMode);
    return () => {
      document.documentElement.classList.toggle('dark', Boolean(readAdminPreferences().darkMode));
    };
  }, [isDarkMode]);

  const {
    data: menuData,
    isLoading: loadingMenu,
    isError: isMenuError,
    error: menuError,
    refetch: refetchMenu,
  } = useCustomerMenuQuery();
  const restaurantSettings = normalizeRestaurantSettings(menuData?.settings);
  const { weatherLine, isLoading: loadingWeather } = useRestaurantWeather({
    enabled: Boolean(menuData) && restaurantSettings.showWeatherWidget === true,
  });
  const closeCurrentOrderSheet = useCallback(() => setShowCurrentOrderSheet(false), []);
  const handleOpenCart = useCallback(() => setShowOrderModal(true), []);
  const handleCloseCart = useCallback(() => setShowOrderModal(false), []);
  const handleCloseOrderSuccess = useCallback(() => setOrderSuccessInfo(null), []);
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
    sig: session.effectiveSig,
  });

  const categories = menuData?.categories || [];
  const menuItems = useMemo(() => menuData?.menuItems || [], [menuData?.menuItems]);
  const combos = useMemo(() => menuData?.combos || [], [menuData?.combos]);
  const promotions = useMemo(() => menuData?.promotions || [], [menuData?.promotions]);
  const activePromotion = useMemo(
    () => selectBestActivePromotion(promotions, new Date(promoClock)),
    [promotions, promoClock],
  );
  const orderingBlock = useMemo(
    () =>
      resolveCustomerOrderingBlock({
        tableCode,
        isSessionError: session.isError,
        tableInfo: session.data?.tableInfo,
        restaurantSettings,
      }),
    [restaurantSettings, session.data?.tableInfo, session.isError, tableCode],
  );
  const orderingUnavailable = orderingBlock.orderingBlocked;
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
    sig: session.effectiveSig,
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
    closeCart: handleCloseCart,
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

  const aiOrderBridge = useCustomerAiOrderBridge({
    combosById,
    menuItemsById,
    customerCart,
    showError,
    onOpenCart: handleOpenCart,
    orderingUnavailable,
    orderPaymentLocked,
    paymentLockedMessage: PAYMENT_LOCKED_MESSAGE,
    maintenanceMode: restaurantSettings.maintenanceMode,
  });

  const isFiltering = selectedCategory !== 'all';
  const displayItems = useMemo(
    () => filterCustomerMenuItems(menuItems, { selectedCategory }),
    [menuItems, selectedCategory],
  );
  const handleClearFilters = useCallback(() => {
    setSelectedCategory('all');
  }, []);

  if (loadingMenu || session.isLoading) return <CustomerMenuSkeleton />;

  if (isMenuError) {
    return (
      <CustomerMenuErrorState
        isDarkMode={isDarkMode}
        errorMessage={menuError?.message}
        onRetry={() => handleRefresh()}
      />
    );
  }

  const tableNumber =
    session.data?.tableInfo?.tableNumber ?? session.data?.sessionState?.displayName;
  const isAnyOverlayOpen =
    showOrderModal ||
    showCurrentOrderSheet ||
    Boolean(orderSuccessInfo) ||
    statusModal.isOpen ||
    Boolean(customerCart.selectedItemForOptions) ||
    serviceRequest.isOpen;

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="qros-menu relative flex h-dvh min-h-dvh justify-center overflow-hidden bg-[var(--qros-backdrop-page)]">
        <div className="qros-menu-surface-canvas safe-left safe-right relative z-10 flex h-dvh min-h-0 w-full max-w-[430px] md:max-w-[390px] flex-col overflow-hidden bg-[var(--qros-cream)] shadow-2xl">
          <PullToRefresh
            className="flex-1"
            contentClassName="qros-menu-no-scrollbar"
            onRefresh={handleRefresh}
            disabled={isAnyOverlayOpen}
          >
            {/* Inner wrapper expands to full scrollable content height; single FoodPatternBackground at z-[1] sits cleanly above both cream surface and white recommendation band (z-0), below content (z-[2]) */}
            <div className="qros-menu-surface-canvas relative min-h-full bg-[var(--qros-cream)] pb-[calc(8.5rem+var(--safe-area-inset-bottom))]">
              <FoodPatternBackground
                className="z-[1]"
                strokeColor={isDarkMode ? 'rgba(195, 214, 47, 0.12)' : 'rgba(23, 72, 42, 0.12)'}
              />

              <div>
                <CustomerMenuHeader
                  restaurantSettings={restaurantSettings}
                  tableNumber={tableNumber}
                  isDarkMode={isDarkMode}
                  onToggleDarkMode={() => setIsDarkMode((current) => !current)}
                  language={language}
                  onToggleLanguage={handleToggleLanguage}
                  wsConnected={wsConnected}
                  weatherLine={weatherLine}
                  loadingWeather={loadingWeather}
                  onCallStaff={serviceRequest.openModal}
                  openServiceRequestCount={serviceRequest.openCount}
                  canCallStaff={
                    Boolean(tableCode) &&
                    session.data?.tableInfo?.status !== 'INACTIVE' &&
                    !orderingBlock.invalidQr
                  }
                />

                {currentOrder && (
                  <div className="sticky top-0 z-40 border-b border-[var(--qros-line)] bg-[var(--qros-cream)]/95 px-[16px] py-2 backdrop-blur-md dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)]/95">
                    <CurrentOrderBanner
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
                      invalidQr={orderingBlock.invalidQr}
                      tableInactive={orderingBlock.tableInactive}
                    />
                  </div>
                )}

                <PromoBanner promotion={activePromotion} />

                <CategoryFilter
                  categories={categories}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  hasTopBanner={Boolean(activePromotion)}
                />

                {restaurantSettings.showCombos !== false && (
                  <ComboSection
                    combos={combos}
                    cart={customerCart.cart}
                    onAddToCart={customerCart.handleAddToCart}
                    onFly={fly}
                    orderingDisabled={orderingUnavailable}
                  />
                )}

                <RecommendationSection
                  recommendations={recommendations}
                  selectedCategory={selectedCategory}
                  timeContext={timeContext}
                  getCartItemQty={customerCart.getCartItemQty}
                  onAddToCart={customerCart.handleAddToCart}
                  onFly={fly}
                  orderingDisabled={orderingUnavailable}
                />

                <MenuItemGrid
                  items={displayItems}
                  getCartItemQty={customerCart.getCartItemQty}
                  onAddToCart={customerCart.handleAddToCart}
                  onFly={fly}
                  orderingDisabled={orderingUnavailable}
                  isFiltering={isFiltering}
                  isSearching={false}
                  onClearFilters={handleClearFilters}
                />
              </div>
            </div>
          </PullToRefresh>

          <CustomerMenuOverlays
            cartRef={cartRef}
            customerCart={customerCart}
            tableNumber={tableNumber}
            tableCode={tableCode}
            tableStatus={session.data?.tableInfo?.status}
            activePromotion={activePromotion}
            restaurantSettings={restaurantSettings}
            crossSell={crossSell}
            submission={submission}
            serviceRequest={serviceRequest}
            wsConnected={wsConnected}
            currentOrder={currentOrder}
            selfCheckout={selfCheckout}
            showOrderModal={showOrderModal}
            onOpenCart={handleOpenCart}
            onCloseCart={handleCloseCart}
            showCurrentOrderSheet={showCurrentOrderSheet}
            onCloseCurrentOrderSheet={closeCurrentOrderSheet}
            onRequestPayment={handleRequestPayment}
            orderSuccessInfo={orderSuccessInfo}
            onCloseOrderSuccess={handleCloseOrderSuccess}
            flyItem={flyItem}
            onFly={fly}
            onClearFly={clearFly}
            showError={showError}
            orderPaymentLocked={orderPaymentLocked}
            paymentLockedMessage={PAYMENT_LOCKED_MESSAGE}
            isAnyOverlayOpen={isAnyOverlayOpen}
            renderAiAssistant={renderAiAssistant}
            aiOrderBridge={aiOrderBridge}
          />
        </div>
      </div>
    </div>
  );
};

const CustomerMenuRoute = ({ renderAiAssistant }) => {
  const { tableCode: routeTableCode } = useParams();
  const [searchParams] = useSearchParams();
  const tableCode = routeTableCode || searchParams.get('tableCode');
  const sig = searchParams.get('sig');

  return (
    <CustomerMenuContent
      key={tableCode || 'no-table'}
      tableCode={tableCode}
      sig={sig}
      renderAiAssistant={renderAiAssistant}
    />
  );
};

const CustomerMenu = ({ renderAiAssistant }) => (
  <ErrorBoundary fullScreen>
    <CustomerMenuRoute renderAiAssistant={renderAiAssistant} />
  </ErrorBoundary>
);

export default CustomerMenu;
