import { writeSheet } from '@/google-sheets/api/write-sheet';
import { useGoogleSheets } from '@/google-sheets/use-google-sheets';
import { useEffect, useState } from 'react';
import { fetchInventory } from '../google-sheets/api/fetch-inventory';
import type { ProductInventory } from '../inventory.types';
import { updateInventory } from '../utils/update-inventory';

type LoadState = {
	status: 'loading' | 'loaded' | 'error';
	message?: string;
};

type SaveState = {
	status: 'error' | 'saved' | 'saving';
	message?: string;
};

export function useInventory(options?: { autoload: boolean }) {
	const { autoload = false } = options || {};

	const { session, spreadsheetId } = useGoogleSheets();

	const [saveState, setSaveState] = useState<SaveState | undefined>();
	const [loadState, setLoadState] = useState<LoadState | undefined>();

	const [inventory, setInventory] = useState<ProductInventory[]>();

	async function _loadInventory() {
		if (session && spreadsheetId) {
			setLoadState({ status: 'loading' });
			try {
				const inventory = await fetchInventory(spreadsheetId);
				setInventory(inventory);
			} catch (error) {
				setLoadState({ status: 'error' });
				return;
			}
			setLoadState({ status: 'loaded' });
			return;
		}
	}

	async function _saveInventory(newInventory: ProductInventory[]) {
		if (!session || !spreadsheetId) {
			return;
		}

		setSaveState({ status: 'saving' });
		try {
			const oldInventory = await fetchInventory(spreadsheetId);
			const updatedInventory = updateInventory(oldInventory, newInventory);

			await writeSheet(
				spreadsheetId,
				'A2',
				updatedInventory.map(({ brand, name, quantity, upc }) => {
					return [upc, brand || '', name || '', quantity];
				}),
			);

			setInventory(updatedInventory);
		} catch (error) {
			setSaveState({ status: 'error' });
			return;
		}
		setSaveState({ status: 'saved' });
	}

	useEffect(() => {
		if (autoload) {
			_loadInventory();
		}
	}, [autoload]);

	return {
		inventory,
		loadInventory: _loadInventory,
		loadState,
		saveInventory: _saveInventory,
		saveState,
	};
}
