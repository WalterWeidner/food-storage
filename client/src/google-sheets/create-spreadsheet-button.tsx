import { createSpreadsheet } from './api/create-spreadsheet';
import { writeSheet } from './api/write-sheet';
import { useGoogleSheets } from './use-google-sheets';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function CreateSpreadsheetButton({
	onCreate,
}: {
	onCreate: (spreadsheetId: string) => void;
}) {
	const { session } = useGoogleSheets();
	const [creating, setCreating] = useState(false);

	async function createNewSpreadsheet() {
		if (!session || creating) return;

		setCreating(true);

		try {
			const sheet = await createSpreadsheet(
				'Food Storage Inventory',
			);

			await writeSheet(
				sheet.spreadsheetId,
				"'Inventory'!A1:D2",
				[['UPC', 'Brand', 'Name', 'Quantity']],
			);

			onCreate(sheet.spreadsheetId);
		} catch (error) {
			console.error('Create/write test failed:', error);
		} finally {
			setCreating(false);
		}
	}

	return (
		<Button disabled={!session || creating} onClick={createNewSpreadsheet}>
			{creating ? 'Creating…' : 'Create a Spreadsheet'}
		</Button>
	);
}
