import type { Product } from '@/google-sheets/api/lookup-product-by-upc';

export type ProductInventory = Product & {
	quantity: number;
};
