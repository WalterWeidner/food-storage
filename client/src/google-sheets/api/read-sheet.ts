import { getSession } from '../google-session';

export async function readSheet(
	spreadsheetId: string,
	range: string,
): Promise<string[][]> {
	const { accessToken } = await getSession();
	const response = await fetch(
		`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
		{
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
		},
	);

	if (!response.ok) {
		throw new Error(`Could not read spreadsheet (${response.status})`);
	}

	const data = await response.json();
	return data.values ?? [];
}
