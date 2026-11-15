import {
	useBarcodeScanner,
	type BarcodeReadResult,
} from './use-barcode-scanner';

import styles from './barcode-scanner.module.css';
import { useState } from 'react';

export type BarcodeScannerProps = {
	onAdd: (barcode: BarcodeReadResult) => void;
	onDone: () => void;
	onRemove: (barcode: BarcodeReadResult) => void;
	scanning: boolean;
};

export function BarcodeScanner({
	onAdd,
	onDone,
	onRemove,
	scanning,
}: BarcodeScannerProps) {
	const [mode, setMode] = useState<'add' | 'remove'>('add');

	useBarcodeScanner({
		scanning,
		onRead: (barcode) => {
			const callback = mode === 'remove' ? onRemove : onAdd;

			callback(barcode);
		},
	});

	return (
		<div className={`${styles.root} ${scanning ? styles.scanning : ''}`}>
			<div className={styles.actions}>
				<div className={styles.toggle}>
					<button onClick={() => setMode('add')}>Add</button>
					<button onClick={() => setMode('remove')}>Remove</button>
				</div>
				<button onClick={onDone}>Done</button>
			</div>
		</div>
	);
}
