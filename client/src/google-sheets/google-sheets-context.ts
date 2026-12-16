import { createContext } from 'react';
import type { GoogleSession } from './api/google-sheets.types';

type GoogleSheetsContextValue = {
	ready: boolean;
	session: GoogleSession | null;
	spreadsheetId: string | null;
	connect: () => Promise<GoogleSession>;
	disconnect: () => void;
	selectSpreadsheet: (id: string | null) => void;
};

export const GoogleSheetsContext = createContext<GoogleSheetsContextValue>({
	ready: false,
	session: null,
	spreadsheetId: null,
	connect: () => Promise.reject(new Error('Google Sheets provider is missing')),
	disconnect: () => {},
	selectSpreadsheet: () => {},
});
