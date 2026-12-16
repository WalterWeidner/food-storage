import {
	listSpreadsheets,
	type SpreadsheetSummary,
} from '@/google-sheets/api/list-spreadsheets';
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from '@/components/ui/combobox';
import { useEffect, useState } from 'react';
import { CreateSpreadsheetButton } from './create-spreadsheet-button';
import { useGoogleSheets } from './use-google-sheets';

export function SpreadsheetPicker() {
	const { session, selectSpreadsheet, spreadsheetId } = useGoogleSheets();

	const connected = Boolean(session);

	const [sheets, setSheets] = useState<SpreadsheetSummary[]>([]);

	const selectedValue =
		sheets.find((sheet) => {
			return sheet.id === spreadsheetId;
		}) ?? null;

	useEffect(() => {
		if (connected) {
			listSpreadsheets().then((spreadsheets) => {
				setSheets(spreadsheets);
			}).catch((error) => console.error('Could not load spreadsheets:', error));
		}
	}, [connected]);

	return (
		<div className='flex flex-wrap gap-2 items-center'>
			<Combobox
				items={sheets}
				itemToStringLabel={(sheet: SpreadsheetSummary) => sheet.name}
				itemToStringValue={(sheet: SpreadsheetSummary) => sheet.id}
				isItemEqualToValue={(a, b) => a.id === b.id}
				onValueChange={(sheet: SpreadsheetSummary | null) => {
					selectSpreadsheet(sheet?.id || null);
				}}
				value={selectedValue}
			>
				<ComboboxInput
					aria-label='Spreadsheet'
					placeholder='Select an existing sheet'
					className='basis-64'
					showClear
				/>
				<ComboboxContent>
					<ComboboxEmpty>No spreadsheets found.</ComboboxEmpty>
					<ComboboxList>
						{(item: SpreadsheetSummary) => (
							<ComboboxItem key={item.id} value={item}>
								{item.name}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{!spreadsheetId && (
				<>
					{' '}
					or{' '}
					<CreateSpreadsheetButton
						onCreate={async (spreadsheetId) => {
							if (connected) {
								const sheets = await listSpreadsheets();
								setSheets(sheets);
							}

							selectSpreadsheet(spreadsheetId);
						}}
					/>
				</>
			)}
		</div>
	);
}
