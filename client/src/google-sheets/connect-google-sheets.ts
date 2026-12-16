import type { GoogleSession } from './api/google-sheets.types';
import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';

const scopes = [
	'https://www.googleapis.com/auth/spreadsheets',
	'https://www.googleapis.com/auth/drive.metadata.readonly',
];

export async function requestGoogleSession(refresh = false): Promise<GoogleSession> {
	if (Capacitor.getPlatform() === 'ios') {
		await SocialLogin.initialize({
			google: {
				iOSClientId: import.meta.env.VITE_GOOGLE_IOS_CLIENT_ID,
				mode: 'online',
			},
		});

		let accessToken: string | undefined;
		if (refresh) {
			// The native SDK renews tokens and restores a previous sign-in if needed.
			({ accessToken } = await SocialLogin.getAuthorizationCode({ provider: 'google' }));
		} else {
			const { result } = await SocialLogin.login({ provider: 'google', options: { scopes } });
			if (result.responseType === 'online') accessToken = result.accessToken?.token;
		}
		if (!accessToken) throw new Error('Google did not return an API access token');

		const response = await fetch(
			`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
		);
		if (!response.ok) throw new Error('Could not check Google access-token expiration');
		const info = await response.json();
		const expiresIn = Number(info.expires_in);
		if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
			throw new Error('Google returned an invalid token expiration');
		}
		return { accessToken, expiresAt: Date.now() + expiresIn * 1000 };
	}

	return new Promise((resolve, reject) => {
		if (!window.google?.accounts?.oauth2) {
			reject(new Error('Google sign-in is not ready'));
			return;
		}
		const tokenClient = google.accounts.oauth2.initTokenClient({
			client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
			scope: scopes.join(' '),
			callback: (response) => {
				if (response.error) {
					reject(new Error(`Google authorization failed: ${response.error}`));
					return;
				}
				const expiresIn = Number(response.expires_in);
				if (!response.access_token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
					reject(new Error('Google returned an invalid access token or expiration'));
					return;
				}
				resolve({ accessToken: response.access_token, expiresAt: Date.now() + expiresIn * 1000 });
			},
			error_callback: (error) => reject(new Error(`Google sign-in popup failed: ${error.type}`)),
		});
		// GIS does not issue refresh tokens; request another access token instead.
		tokenClient.requestAccessToken({ prompt: '' });
	});
}
