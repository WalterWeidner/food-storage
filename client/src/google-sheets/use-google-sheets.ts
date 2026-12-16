import { useContext } from 'react';
import { GoogleSheetsContext } from './google-sheets-context';

export function useGoogleSheets() {
	return useContext(GoogleSheetsContext);
}
