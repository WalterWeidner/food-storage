import { Capacitor } from '@capacitor/core';
import { useEffect, useState } from 'react';

export function useGoogleOAuthReady() {
	const [ready, setReady] = useState(
		() =>
			Capacitor.getPlatform() === 'ios' ||
			Boolean(window.google?.accounts?.oauth2),
	);

	useEffect(() => {
		if (ready) return;

		const interval = window.setInterval(() => {
			if (window.google?.accounts?.oauth2) {
				setReady(true);
				window.clearInterval(interval);
			}
		}, 100);

		return () => window.clearInterval(interval);
	}, [ready]);

	return ready;
}
