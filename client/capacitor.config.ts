import process from 'node:process';
import type { CapacitorConfig } from '@capacitor/cli';

const devServerUrl = process.env.CAP_DEV_SERVER_URL;

const config: CapacitorConfig = {
	appId: 'com.codeprotocol.foodstorage',
	appName: 'food-storage-client',
	webDir: 'dist',

	...(devServerUrl && {
		server: {
			url: devServerUrl,
			cleartext: true,
		},
	}),
};

export default config;
