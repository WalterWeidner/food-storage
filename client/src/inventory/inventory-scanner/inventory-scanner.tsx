import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
	lookupProductByUPC,
	type Product,
} from '@/google-sheets/api/lookup-product-by-upc';
import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { Toast } from '@capacitor/toast';
import { XIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';
import { useEffect, useState } from 'react';
import { SafeArea } from '../../components/ui/safe-area';
import { useBarcodeScanner } from '../../hooks/use-barcode-scanner';
import type { ProductInventory } from '../inventory.types';
import type { ScanMode } from './inventory-scanner.types';
import { ScannedInventoryDrawer } from './scanned-inventory-drawer';

export type InventoryScannerProps = {
	onSave: (inventory: ProductInventory[]) => void;
	onCancel: () => void;
	scanning: boolean;
};

export function InventoryScanner({
	onCancel,
	onSave,
	scanning,
}: InventoryScannerProps) {
	const [mode, setMode] = useState<ScanMode>('add');

	const [inventory, setInventory] = useState<ProductInventory[]>([
		// {
		// 	brand: 'Great Value',
		// 	name: 'Olives',
		// 	upc: '20910290121',
		// 	quantity: 1,
		// },
	]);

	useEffect(() => {
		if (Capacitor.isNativePlatform()) {
			ScreenOrientation.lock({ orientation: 'portrait' }).catch(console.error);
		}
	}, []);

	useEffect(() => {
		setInventory([]);
	}, [scanning]);

	useBarcodeScanner({
		scanning,
		onRead: async (barcode) => {
			await Haptics.vibrate({ duration: 500 });

			const upc = barcode.value;

			let product: Product | null;
			if (!inventory.some((item) => item.upc === upc)) {
				try {
					product = await lookupProductByUPC(upc);
				} catch {
					await Toast.show({
						text: 'Sorry, we could not find product by its UPC.',
					});
				}
			}

			setInventory((items) => {
				const existing = items.find((item) => item.upc === upc);

				if (existing) {
					return items.map((item) =>
						item.upc === upc ? { ...item, quantity: item.quantity + 1 } : item,
					);
				}

				return [...items, { ...product, upc, quantity: 1 }];
			});
		},
	});

	function handleCancel() {
		setInventory([]);
		onCancel();
	}

	return (
		<SafeArea className={cn('h-full', scanning ? 'block' : 'hidden')}>
			<div className='flex flex-col h-full justify-between w-full'>
				<div className='align-center flex justify-center mt-2'>
					<div className='flex-1'></div>
					<div className='bg-gray-50 inline-flex justify-center p-2 rounded-4xl shadow-xs'>
						<ToggleGroup
							aria-label='Toggle add or remove mode'
							defaultValue={['add']}
							onValueChange={(value) => setMode(value[0] as ScanMode)}
						>
							<ToggleGroupItem value='add'>Adding</ToggleGroupItem>
							<ToggleGroupItem value='remove'>Removing</ToggleGroupItem>
						</ToggleGroup>
					</div>
					<div className='flex flex-1 items-center pr-2 justify-right'>
						<Button
							className='ml-auto rounded-full'
							onClick={onCancel}
							size='icon'
							variant='outline'
						>
							<HugeiconsIcon icon={XIcon} />
						</Button>
					</div>
				</div>

				<ScannedInventoryDrawer
					mode={mode}
					open={scanning && inventory.length > 0}
					inventory={inventory}
					onSave={() => {
						const _inventory: ProductInventory[] =
							mode === 'remove'
								? inventory.map(({ quantity, ...productInventory }) => {
										return {
											...productInventory,
											quantity: quantity && quantity > 0 ? -quantity : quantity,
										};
									})
								: inventory;

						onSave(_inventory);
					}}
					onChange={(inventory) => setInventory(inventory)}
					onCancel={handleCancel}
				/>
			</div>
		</SafeArea>
	);
}
