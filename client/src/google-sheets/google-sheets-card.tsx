import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { ConnectSheetsButton } from './connect-sheets-button/connect-sheets-button';
import { SpreadsheetPicker } from './spreadsheet-picker';
import { useGoogleSheets } from './use-google-sheets';

export function GoogleSheetsCard() {
	const { session } = useGoogleSheets();

	return (
		<Card>
			<CardHeader>
				<CardTitle>Connect Google Sheets</CardTitle>
				<CardDescription>
					Sync your food storage inventory to Google Sheets.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<ConnectSheetsButton />
				{session && <SpreadsheetPicker />}
			</CardContent>
		</Card>
	);
}
