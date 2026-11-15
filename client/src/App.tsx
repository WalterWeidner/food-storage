import { useState } from 'react';
import './App.css';

import { BarcodeScanner } from './barcode-scanner/barcode-scanner';
import { Toast } from '@capacitor/toast';
import { lookupProductByUPC } from './api/lookup-product-by-upc';

function App() {
	const [scanning, setScanning] = useState(false);

	async function lookupProduct(barcode: string) {
		const url =
			`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json` +
			'?fields=code,product_name,brands,quantity,image_front_url';
		console.log('Looking up UPC...');
		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Product lookup failed: ${response.status}`);
		}

		const data = await response.json();
		return data.status === 1 ? data.product : null;
	}

	return (
		<>
			<main>
				<section id='center'>
					<div>
						<h1>Food Storage</h1>
					</div>
					<button type='button' onClick={() => setScanning(true)}>
						Scan Barcode
					</button>
				</section>
			</main>
			<BarcodeScanner
				scanning={scanning}
				onAdd={async ({ value }: { value: string }) => {
					let result;
					try {
						result = await lookupProductByUPC(value);
					} catch (e) {
						console.log('Fetch error', e);
					}

					console.log('Result', result);
					Toast.show({ text: `Adding one ${value}` });
				}}
				onRemove={({ value }: { value: string }) => {
					Toast.show({ text: `Removing one ${value}` });
				}}
				onDone={() => {
					console.log('Clicked Done');
					setScanning(false);
				}}
			/>
		</>
	);
}

export default App;
