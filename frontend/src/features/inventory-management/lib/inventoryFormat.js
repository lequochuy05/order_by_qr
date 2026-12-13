import { INVENTORY_UNITS } from './inventoryConstants.js';

export const getInventoryUnitOptions = (currentUnit) => {
  const normalizedUnit = currentUnit?.trim();
  if (normalizedUnit && !INVENTORY_UNITS.includes(normalizedUnit)) {
    return [...INVENTORY_UNITS, normalizedUnit];
  }
  return INVENTORY_UNITS;
};
