import { Button } from '@/components/ui/button';
import { useGoogleSheets } from '../use-google-sheets';

export function ConnectSheetsButton() {
	const { connect, ready, session } = useGoogleSheets();

	return (
		!session && (
			<Button disabled={!ready} onClick={() => { void connect().catch((error) => console.error('Google connection failed:', error)); }}>
				{!ready
					? 'Loading Google…'
					: session
						? 'Reconnect Google Sheets'
						: 'Connect Google Sheets'}
			</Button>
		)
	);
}
