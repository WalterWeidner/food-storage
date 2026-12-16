import type { ProductInventory } from '@/inventory/inventory.types';
import { deserializeProductInventory } from './deserialize-product-inventory';

export function deserializeInventory(rows: string[][]): ProductInventory[] {
	return rows.map((row) => deserializeProductInventory(row));
}
