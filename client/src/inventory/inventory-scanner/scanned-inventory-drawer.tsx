import { Button } from '@/components/ui/button';
import {
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from '@/components/ui/drawer';
import { InventoryItem } from '@/inventory/inventory-item';
import { useState } from 'react';
import type { ProductInventory } from '../inventory.types';
import type { ScanMode } from './inventory-scanner.types';

export type ScannedInventoryProps = {
	inventory: ProductInventory[];
	mode: ScanMode;
	onCancel: () => void;
	onChange: (productInventory: ProductInventory[]) => void;
	onSave: () => Promise<void> | void;
	open?: boolean;
};

export function ScannedInventoryDrawer({
	inventory,
	mode,
	open = false,
	onCancel,
	onChange,
	onSave,
}: ScannedInventoryProps) {
	function handleQuantityChange(
		productInventory: ProductInventory,
		quantity: number,
	) {
		const newItems = inventory.map((item) => {
			return item.upc === productInventory.upc ? { ...item, quantity } : item;
		});
		onChange(newItems);
	}

	const [saving, setSaving] = useState(false);

	return (
		<Drawer open={open} modal={false}>
			<DrawerContent>
				<form
					onSubmit={async (event) => {
						event.preventDefault();
						setSaving(saving);
						try {
							await onSave();
						} finally {
							setSaving(false);
						}
					}}
				>
					<DrawerHeader>
						<DrawerTitle>Scanned Items</DrawerTitle>
						<DrawerDescription>
							You're {mode === 'add' ? 'adding' : 'removing'} these items.
						</DrawerDescription>
					</DrawerHeader>
					<div className='flex-1 scroll-fade overflow-y-auto p-4'>
						{inventory &&
							inventory.map((productInventory) => {
								return (
									<InventoryItem
										productInventory={productInventory}
										onQuantityChange={(quantity) => {
											handleQuantityChange(productInventory, quantity);
										}}
									/>
								);
							})}
					</div>
					<DrawerFooter>
						<Button disabled={saving} type='submit'>
							Save
						</Button>
						<DrawerClose
							render={
								<Button disabled={saving} onClick={onCancel} variant='outline'>
									Cancel
								</Button>
							}
						/>
					</DrawerFooter>
				</form>
			</DrawerContent>
		</Drawer>
	);
}
