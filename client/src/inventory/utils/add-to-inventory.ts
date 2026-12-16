import { updateInventory } from './update-inventory';
import type { ProductInventory } from '../inventory.types';

export function addToInventory(
	base: ProductInventory[],
	added: ProductInventory[],
) {
	return updateInventory(base, added, (base, added) => {
		const baseQuantity = base?.quantity || 0;
		const addedQuantity = added?.quantity || 0;

		const quantity = baseQuantity + addedQuantity;
		const upc = base?.upc || added?.upc;

		if (!upc) {
			throw new Error('No UPC was found on either ProductInventory');
		}

		return {
			...(base || {}),
			...(added || {}),
			quantity,
			upc,
		};
	});
}
