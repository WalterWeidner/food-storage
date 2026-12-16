import { QuantityInput } from '@/components/ui/quantity-input';
import type { ProductInventory } from './inventory.types';
import { Button } from '@/components/ui/button';
import { HugeiconsIcon } from '@hugeicons/react';
import { MoreVerticalIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';

type InventoryItemProps = {
	productInventory: ProductInventory;
	onQuantityChange: (quantity: number) => void;
};

export function InventoryItem({
	onQuantityChange,
	productInventory,
}: InventoryItemProps) {
	const { brand, name, quantity } = productInventory;

	return (
		<li className='flex items-center gap-2 min-h-10 shrink-0 '>
			{/* <Button size='icon-sm' variant='ghost'>
				<HugeiconsIcon icon={ScanBarcode} />
			</Button> */}

			<div className='flex flex-col grow min-w-0'>
				<span className='truncate'>{name}</span>
				{brand ? (
					<span className='text-sm text-muted-foreground'>{brand}</span>
				) : null}
			</div>

			<QuantityInput
				value={quantity}
				onChange={(value) => onQuantityChange(value)}
			/>
			{/* <Button className='text-muted-foreground' size='icon-sm' variant='ghost'>
				<HugeiconsIcon icon={MoreVerticalIcon} />
			</Button> */}

			{/* <Button className='ml-2' size='icon' variant='ghost'>
										<HugeiconsIcon icon={XIcon} />
									</Button> */}
		</li>
	);
}
