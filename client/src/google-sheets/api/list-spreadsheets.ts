import { getSession } from '../google-session';

export type SpreadsheetSummary = {
	id: string;
	name: string;
	modifiedTime?: string;
	webViewLink?: string;
};

type ListFilesResponse = {
	files?: SpreadsheetSummary[];
	nextPageToken?: string;
};

export async function listSpreadsheets(): Promise<SpreadsheetSummary[]> {
	const spreadsheets: SpreadsheetSummary[] = [];
	let pageToken: string | undefined;

	do {
		const params = new URLSearchParams({
			q: "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false",
			fields: 'nextPageToken,files(id,name,modifiedTime,webViewLink)',
			orderBy: 'modifiedTime desc',
			pageSize: '100',
		});

		if (pageToken) {
			params.set('pageToken', pageToken);
		}

		const { accessToken } = await getSession();
		const response = await fetch(
			`https://www.googleapis.com/drive/v3/files?${params}`,
			{
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			},
		);

		if (!response.ok) {
			throw new Error(`Could not list spreadsheets (${response.status})`);
		}

		const data: ListFilesResponse = await response.json();

		spreadsheets.push(...(data.files ?? []));
		pageToken = data.nextPageToken;
	} while (pageToken);

	return spreadsheets;
}
