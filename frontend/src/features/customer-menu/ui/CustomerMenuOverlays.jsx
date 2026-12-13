import CallStaffModal from './CallStaffModal.jsx';
import CartModal from './CartModal.jsx';
import CurrentOrderSheet from './CurrentOrderSheet.jsx';
import FlyingImageOverlay from './FlyingImageOverlay.jsx';
import ItemOptionsModal from './ItemOptionsModal.jsx';
import OrderSuccessOverlay from './OrderSuccessOverlay.jsx';
import ShoppingCart from './ShoppingCart.jsx';

export default function CustomerMenuOverlays({
  cartRef,
  customerCart,
  tableNumber,
  tableCode,
  tableStatus,
  activePromotion,
  restaurantSettings,
  crossSell,
  submission,
  serviceRequest,
  wsConnected,
  currentOrder,
  selfCheckout,
  showOrderModal,
  onOpenCart,
  onCloseCart,
  showCurrentOrderSheet,
  onCloseCurrentOrderSheet,
  onRequestPayment,
  orderSuccessInfo,
  onCloseOrderSuccess,
  flyItem,
  onFly,
  onClearFly,
  showError,
  orderPaymentLocked,
  paymentLockedMessage,
  isAnyOverlayOpen,
  renderAiAssistant,
  aiOrderBridge,
}) {
  return (
    <>
      <ShoppingCart ref={cartRef} cart={customerCart.cart} onOpenCart={onOpenCart} />
      <CartModal
        isOpen={showOrderModal}
        onClose={onCloseCart}
        cart={customerCart.cart}
        tableNumber={tableNumber}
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
        orderingBlockMessage={paymentLockedMessage}
        handleSubmitOrder={submission.handleSubmitOrder}
      />
      <ItemOptionsModal
        key={customerCart.selectedItemForOptions?.id || 'item-options-closed'}
        item={customerCart.selectedItemForOptions}
        isOpen={Boolean(customerCart.selectedItemForOptions)}
        onClose={() => customerCart.setSelectedItemForOptions(null)}
        onConfirm={customerCart.handleAddWithOptions}
        onError={showError}
        onFly={onFly}
      />
      {restaurantSettings.enableAiAssistant !== false &&
        renderAiAssistant &&
        renderAiAssistant(isAnyOverlayOpen, aiOrderBridge)}
      <CallStaffModal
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
      <CurrentOrderSheet
        isOpen={showCurrentOrderSheet}
        order={currentOrder}
        checkout={selfCheckout}
        onClose={onCloseCurrentOrderSheet}
        onRequestPayment={onRequestPayment}
        tableStatus={tableStatus}
        tableCode={tableCode}
        restaurantSettings={restaurantSettings}
      />
      <OrderSuccessOverlay
        key={orderSuccessInfo ? 'order-success-open' : 'order-success-closed'}
        isOpen={Boolean(orderSuccessInfo)}
        message={orderSuccessInfo?.message}
        imageUrl={orderSuccessInfo?.imageUrl}
        onClose={onCloseOrderSuccess}
      />
      {flyItem && <FlyingImageOverlay item={flyItem} onEnd={onClearFly} />}
    </>
  );
}
