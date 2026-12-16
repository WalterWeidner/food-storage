import { getSession } from '../google-session';

type CreatedSpreadsheet = {
	spreadsheetId: string;
	spreadsheetUrl: string;
};

export async function createSpreadsheet(
	title: string,
): Promise<CreatedSpreadsheet> {
	const { accessToken } = await getSession();
	const response = await fetch(
		'https://sheets.googleapis.com/v4/spreadsheets',
		{
			method: 'POST',
			headers: {
				Authorization: `Bearer ${accessToken}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				properties: { title },
				sheets: [{ properties: { title: 'Inventory' } }],
			}),
		},
	);

	if (!response.ok) {
		throw new Error(`Could not create spreadsheet (${response.status})`);
	}

	return response.json();
}
