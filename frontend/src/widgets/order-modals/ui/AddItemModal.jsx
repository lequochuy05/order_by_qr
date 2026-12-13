import { ItemOptionsModal } from '@entities/menu-item';
import { formatOrderSource } from '@shared/lib';
import useAddItemsCart from '../model/useAddItemsCart.js';
import { SharedModal } from '@shared/ui';
import AddItemCartPane from './add-item/AddItemCartPane.jsx';
import AddItemCatalogPane from './add-item/AddItemCatalogPane.jsx';

const AddItemModal = ({ isOpen, onClose, table, onSubmit, isSubmitting }) => {
  const addItems = useAddItemsCart({ isOpen, table, onSubmit });
  const sourceLabel = formatOrderSource(
    table?.displayName || table?.tableNumber ? table : { orderType: 'TAKEAWAY' },
  );

  if (!isOpen) return null;

  return (
    <>
      <SharedModal
        isOpen={isOpen}
        onClose={onClose}
        className="max-w-5xl !h-[92dvh] !max-h-[92dvh] !w-[calc(100vw-1rem)] !flex-col !overflow-hidden !rounded-[28px] !p-0 md:!h-[90vh] md:!max-h-[90vh] md:!w-full md:!flex-row"
        ariaLabel={`Thêm món - ${sourceLabel}`}
      >
        <AddItemCatalogPane
          sourceLabel={sourceLabel}
          activeTab={addItems.activeTab}
          onTabChange={addItems.setActiveTab}
          categories={addItems.categories}
          selectedCategory={addItems.selectedCategory}
          onCategoryChange={addItems.setSelectedCategory}
          catalogLoading={addItems.catalogLoading}
          displayList={addItems.displayList}
          onItemClick={addItems.handleItemClick}
        />
        <AddItemCartPane
          cart={addItems.cart}
          total={addItems.total}
          onClose={onClose}
          onUpdateItem={addItems.updateCartItem}
          onRemoveItem={addItems.removeFromCart}
          onConfirm={addItems.handleConfirm}
          isSubmitting={isSubmitting}
        />
      </SharedModal>

      <ItemOptionsModal
        key={addItems.selectedItemForOptions?.id || 'closed'}
        item={addItems.selectedItemForOptions}
        isOpen={Boolean(addItems.selectedItemForOptions)}
        onClose={() => addItems.setSelectedItemForOptions(null)}
        onConfirm={addItems.handleConfirmOptions}
      />
    </>
  );
};

export default AddItemModal;
