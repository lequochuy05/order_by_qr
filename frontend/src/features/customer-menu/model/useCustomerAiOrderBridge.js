import { useCallback, useMemo } from 'react';

/**
 * Bridges live menu catalog & cart state into the AI assistant drawer so
 * suggestions can be added to the cart or checked against ordering locks.
 */
export default function useCustomerAiOrderBridge({
  combosById,
  menuItemsById,
  customerCart,
  showError,
  onOpenCart,
  orderingUnavailable,
  orderPaymentLocked,
  paymentLockedMessage,
  maintenanceMode,
}) {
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

  return useMemo(
    () => ({
      onAddSuggestion: handleAddAiSuggestion,
      getSuggestionCartQty: getAiSuggestionCartQty,
      onOpenCart,
      cartItemCount,
      orderingBlocked: orderingUnavailable || orderPaymentLocked,
      orderingBlockReason: orderPaymentLocked
        ? paymentLockedMessage
        : orderingUnavailable
          ? maintenanceMode
            ? 'Quán đang bảo trì, tạm ngưng đặt món.'
            : 'Quán đang tạm ngưng nhận đơn mới.'
          : '',
    }),
    [
      cartItemCount,
      getAiSuggestionCartQty,
      handleAddAiSuggestion,
      maintenanceMode,
      onOpenCart,
      orderPaymentLocked,
      orderingUnavailable,
      paymentLockedMessage,
    ],
  );
}
