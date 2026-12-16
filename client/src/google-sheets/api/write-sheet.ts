import { getSession } from '../google-session';

export async function writeSheet(
	spreadsheetId: string,
	range: string,
	values: (string | number | boolean)[][],
): Promise<void> {
	const url =
		`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}` +
		`/values/${encodeURIComponent(range)}?valueInputOption=RAW`;

	const { accessToken } = await getSession();
	const response = await fetch(url, {
		method: 'PUT',
		headers: {
			Authorization: `Bearer ${accessToken}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			range,
			majorDimension: 'ROWS',
			values,
		}),
	});

	if (!response.ok) {
		throw new Error(`Could not write spreadsheet (${response.status})`);
	}
}
