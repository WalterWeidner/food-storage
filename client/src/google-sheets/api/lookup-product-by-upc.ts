export type Product = {
	upc: string;
	brand?: string;
	name?: string;
};

export async function lookupProductByUPC(barcode: string) {
	const url =
		`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json` +
		'?fields=code,product_name,brands,quantity,image_front_url';

	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(`Product lookup failed: ${response.status}`);
	}

	const data = await response.json();

	return data.status === 1
		? ({
				upc: data.code,
				brand: data.product.brands,
				name: data.product.product_name,
			} as Product)
		: null;
}
