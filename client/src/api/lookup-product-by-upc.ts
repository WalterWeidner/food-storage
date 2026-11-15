export async function lookupProductByUPC(barcode: string) {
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
