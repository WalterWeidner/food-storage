import type { ProductInventory } from '@/inventory/inventory.types';
import { keyBy } from 'lodash-es';

export function updateInventory(
	oldInventory: ProductInventory[],
	newInventory: ProductInventory[],
	merge?: (
		oldInventory?: ProductInventory,
		newInventory?: ProductInventory,
	) => ProductInventory,
) {
	const oldInventoryByUPC = keyBy(oldInventory, 'upc');
	const newInventoryByUPC = keyBy(newInventory, 'upc');

	const keys = new Set([
		...Object.keys(oldInventoryByUPC),
		...Object.keys(newInventoryByUPC),
	]);

	return [...keys].map((key) => {
		const oldProductInventory = oldInventoryByUPC[key];
		const newProductInventory = newInventoryByUPC[key];

		if (typeof merge === 'function') {
			return merge(oldProductInventory, newProductInventory);
		}

		return {
			...(oldProductInventory || {}),
			...(newProductInventory || {}),
		};
	});
}
