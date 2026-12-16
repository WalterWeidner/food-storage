import type { ProductInventory } from '../../inventory.types';

export function deserializeProductInventory(row: string[]): ProductInventory {
	return {
		brand: row[1] || '',
		name: row[2] || '',
		quantity: Number(row[3]),
		upc: row[0],
	};
}
