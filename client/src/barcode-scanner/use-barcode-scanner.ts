import type { PluginListenerHandle } from '@capacitor/core';
import { CameraPreview, type BarcodeScanResult } from '@capgo/camera-preview';
import { useEffect, useRef } from 'react';

export type BarcodeReadResult = Pick<BarcodeScanResult, 'format' | 'value'>;

export function useBarcodeScanner({
	scanning,
	onRead,
}: {
	scanning: boolean;
	onRead: (barcode: BarcodeScanResult) => void;
}) {
	const isScanningRef = useRef<boolean>(false);

	const listenerRef = useRef<PluginListenerHandle>(null);

	async function startScanning() {
		isScanningRef.current = true;

		const { camera } = await CameraPreview.requestPermissions({
			disableAudio: true,
		});

		if (camera !== 'granted') return;

		listenerRef.current = await CameraPreview.addListener(
			'barcodeScanned',
			async ({ barcodes }) => {
				for (const barcode of barcodes) {
					onRead(barcode);
				}
			},
		);

		document.body.classList.add('scanning');

		await CameraPreview.start({
			position: 'rear',
			toBack: true,
			disableAudio: true,
		});

		await CameraPreview.startBarcodeScanner({
			formats: ['upc_a', 'upc_e', 'ean_13', 'ean_8'],
		});
	}

	async function stopScanning() {
		const { isRunning } = await CameraPreview.isRunning();

		if (isRunning) {
			await CameraPreview.stopBarcodeScanner();
			await CameraPreview.stop();
		}

		await listenerRef.current?.remove();

		document.body.classList.remove('scanning');

		isScanningRef.current = false;
	}

	useEffect(() => {
		const alreadyScanning = isScanningRef.current;
		console.log('scanning', scanning, alreadyScanning);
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
