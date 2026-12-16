import { readSheet } from '@/google-sheets/api/read-sheet';
import { deserializeInventory } from '@/inventory/google-sheets/utils/deserialize-inventory';

export async function fetchInventory(
	spreadsheetId: string,
) {
	const sheet = await readSheet(spreadsheetId, 'Inventory!A2:D');

	return deserializeInventory(sheet);
}
