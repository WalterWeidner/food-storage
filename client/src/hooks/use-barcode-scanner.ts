import type { PluginListenerHandle } from '@capacitor/core';
import {
	CameraPreview,
	type BarcodeScannerOptions,
	type BarcodeScanResult,
} from '@capgo/camera-preview';
import { useEffect, useRef } from 'react';

export type BarcodeReadResult = Pick<BarcodeScanResult, 'format' | 'value'>;

const barcodeScannerConfig: BarcodeScannerOptions = {
	formats: ['upc_a', 'upc_e', 'ean_13', 'ean_8'],
};

const barcodeScanDelayMs = 2e3;

export function useBarcodeScanner({
	scanning,
	onRead,
}: {
	scanning: boolean;
	onRead: (barcode: BarcodeScanResult) => void;
}) {
	const isScanningRef = useRef<boolean>(false);

	const listenerRef = useRef<PluginListenerHandle>(null);

	const onReadRef = useRef<typeof onRead>(null);
	onReadRef.current = onRead;

	async function startScanning() {
		isScanningRef.current = true;

		document.body.setAttribute('data-scanning', '');

		const { camera } = await CameraPreview.requestPermissions({
			disableAudio: true,
		});

		if (camera !== 'granted') return;

		listenerRef.current = await CameraPreview.addListener(
			'barcodeScanned',
			async ({ barcodes }) => {
				const onRead = onReadRef.current;
				await CameraPreview.stopBarcodeScanner();

				for (const barcode of barcodes) {
					if (typeof onRead === 'function') {
						onRead(barcode);
					}
				}
				setTimeout(
					() => CameraPreview.startBarcodeScanner(barcodeScannerConfig),
					barcodeScanDelayMs,
				);
			},
		);

		await CameraPreview.start({
			aspectMode: 'cover',
			aspectRatio: 'fill',
			disableAudio: true,
			position: 'rear',
			toBack: true,
		});

		await CameraPreview.startBarcodeScanner(barcodeScannerConfig);
	}

	async function stopScanning() {
		const { isRunning } = await CameraPreview.isRunning();

		if (isRunning) {
			await CameraPreview.stopBarcodeScanner();
			await CameraPreview.stop();
		}

		await listenerRef.current?.remove();

		document.body.removeAttribute('data-scanning');

		isScanningRef.current = false;
	}

	useEffect(() => {
		const alreadyScanning = isScanningRef.current;
		if (scanning && !alreadyScanning) {
			startScanning();
			return;
		}

		if (!scanning && alreadyScanning) {
			console.log('stopping scan');
			stopScanning();
			return;
		}
	}, [scanning]);

	useEffect(() => {
		return () => {
			if (isScanningRef.current) {
				stopScanning();
			}
		};
	}, []);
}
