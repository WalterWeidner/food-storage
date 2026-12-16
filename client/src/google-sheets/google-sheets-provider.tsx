import { getSpreadsheetId } from '@/google-sheets/utils/get-spreadsheet-id';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { connect, disconnect, getSessionSnapshot, subscribeToSession } from './google-session';
import { spreadsheetIdStorageKey } from './constants';
import { GoogleSheetsContext } from './google-sheets-context';
import { useGoogleOAuthReady } from './use-google-oauth-ready';

export function GoogleSheetsProvider({ children }: { children?: ReactNode }) {
	const googleReady = useGoogleOAuthReady();

	const session = useSyncExternalStore(subscribeToSession, getSessionSnapshot);

	const [spreadsheetId, setSpreadsheetId] = useState<string | null>(null);

	useEffect(() => {
		getSpreadsheetId().then((spreadsheetId) => setSpreadsheetId(spreadsheetId));
	}, []);

	function selectSpreadsheet(id: string | null) {
		setSpreadsheetId(id);

		if (id === null) {
			localStorage.removeItem(spreadsheetIdStorageKey);
		} else {
			localStorage.setItem(spreadsheetIdStorageKey, id);
		}
	}

	return (
		<GoogleSheetsContext.Provider
			value={{
				ready: googleReady,
				session,
				spreadsheetId,
				selectSpreadsheet,
				connect,
				disconnect,
			}}
		>
			{children}
		</GoogleSheetsContext.Provider>
	);
}
