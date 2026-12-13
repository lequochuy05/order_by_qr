import { ChevronDown, Loader2, Trash2 } from 'lucide-react';
import { FormLabel, TextField } from '@shared/ui';

const RecipeFormRows = ({ recipeItems, inventoryItems, setRecipeItems, isManager, loading }) => {
  if (loading) {
    return (
      <div className="flex justify-center rounded-[20px] border border-dashed border-[var(--qros-line)] py-12 text-[var(--qros-orange)]">
        <Loader2 size={28} className="animate-spin" />
      </div>
    );
  }

  if (recipeItems.length === 0) {
    return (
      <div className="rounded-[20px] border-2 border-dashed border-[var(--qros-line)] py-10 text-center text-sm font-medium italic text-[var(--qros-muted)]">
        Chưa có nguyên liệu trong định mức món này.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recipeItems.map((row, index) => {
        const selectedInventory = inventoryItems.find(
          (item) => String(item.id) === String(row.inventoryItemId),
        );
        return (
          <div
            key={`${row.inventoryItemId}-${index}`}
            className={`grid grid-cols-1 gap-3 rounded-[20px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-4 transition-colors ${
              isManager ? 'md:grid-cols-[1fr_190px_48px]' : 'md:grid-cols-[1fr_190px]'
            } md:items-end`}
          >
            <label className="block">
              <FormLabel className="!mb-2 !tracking-[0.16em]">Nguyên liệu</FormLabel>
              <span className="group relative block">
                <select
                  value={row.inventoryItemId}
                  disabled={!isManager}
                  onChange={(e) => {
                    const next = [...recipeItems];
                    next[index] = { ...row, inventoryItemId: e.target.value };
                    setRecipeItems(next);
                  }}
                  className="h-[50px] w-full cursor-pointer appearance-none rounded-[16px] border-2 border-[var(--qros-line)] bg-[var(--qros-white)] px-4 pr-10 text-sm font-bold text-[var(--qros-ink)] outline-none transition focus:border-[var(--qros-forest)] focus:ring-4 focus:ring-[var(--qros-lime)]/30 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {inventoryItems.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.unit})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--qros-muted)] transition-colors group-focus-within:text-[var(--qros-orange)]"
                />
              </span>
            </label>
            <TextField
              type="number"
              min="0.001"
              step="0.001"
              label={`Lượng / món${selectedInventory ? ` (${selectedInventory.unit})` : ''}`}
              value={row.quantityRequired}
              disabled={!isManager}
              onChange={(value) => {
                const next = [...recipeItems];
                next[index] = { ...row, quantityRequired: value };
                setRecipeItems(next);
              }}
              required
            />
            {isManager && (
              <button
                type="button"
                title="Xóa dòng"
                aria-label="Xóa dòng nguyên liệu"
                onClick={() =>
                  setRecipeItems(recipeItems.filter((_, rowIndex) => rowIndex !== index))
                }
                className="flex h-[50px] items-center justify-center rounded-full border border-[var(--qros-orange)]/30 bg-[var(--qros-orange)]/10 text-[var(--qros-orange)] transition-all hover:bg-[var(--qros-orange)] hover:text-white active:scale-95"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default RecipeFormRows;
