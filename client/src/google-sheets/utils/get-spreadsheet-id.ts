import { spreadsheetIdStorageKey } from '../constants';

export async function getSpreadsheetId() {
	return localStorage.getItem(spreadsheetIdStorageKey);
}
