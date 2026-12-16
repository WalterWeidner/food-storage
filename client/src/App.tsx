import { useEffect, useState, type SubmitEvent } from 'react';

import { AppShell } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { GoogleSheetsCard } from '@/google-sheets';
import { useGoogleSheets } from '@/google-sheets/use-google-sheets';
import { InventoryItem } from '@/inventory/inventory-item';
import { Toast } from '@capacitor/toast';
import {
	Home07Icon,
	HomeIcon,
	ScanBarcode,
	Search02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import {
	addToInventory,
	InventoryScanner,
	useInventory,
	type ProductInventory,
} from './inventory';

import { Spinner } from '@/components/ui/spinner';

function App() {
	const [scanning, setScanning] = useState(false);

	const { session, spreadsheetId } = useGoogleSheets();

	const connected = Boolean(session);

	const { loadInventory, loadState, inventory, saveInventory, saveState } =
		useInventory();

	const [draftInventory, setDraftInventory] = useState<
		ProductInventory[] | null
	>();

	useEffect(() => {
		if (connected && spreadsheetId) {
			loadInventory();
		}
	}, [connected, spreadsheetId]);

	function updateQuantity(
		changedProductInventory: ProductInventory,
		quantity: number,
	) {
		setDraftInventory((_draftInventory) => {
			if (!draftInventory) {
				_draftInventory = inventory;
			}

			return _draftInventory?.map((productInventory) => {
				return productInventory.upc === changedProductInventory.upc
					? {
							...productInventory,
							quantity,
						}
					: productInventory;
			});
		});
	}

	async function save(inventory: ProductInventory[]) {
		try {
			await saveInventory(inventory);

			Toast.show({ text: 'Your changes have been saved!' });
		} catch {
			Toast.show({
				text: 'A problem occurred when saving your changes. Please try again.',
			});
		}
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (inventory && draftInventory) {
			await save(draftInventory);
			setDraftInventory(null);
		}
	}

	function handleCancelScannedInventory() {
		setScanning(false);
	}

	async function handleSaveScannedInventory(
		scannedInventory: ProductInventory[],
	) {
		if (inventory) {
			const updatedInventory = addToInventory(inventory, scannedInventory);

			await saveInventory(updatedInventory);

			setScanning(false);
		}
	}

	const displayedInventory = draftInventory ? draftInventory : inventory;

	return (
		<>
			<AppShell className='h-full' hidden={scanning}>
				<div className='flex flex-col gap-2'>
					<div className='flex flex-col grow gap-4'>
						<GoogleSheetsCard />

						<Loader
							loading={loadState?.status === 'loading'}
							renderIndicator={() => (
								<div className='flex flex-col gap-2 items-center justify-center p-5 w-full'>
									<Spinner className='text-gray-400 size-8' />
								</div>
							)}
						>
							{loadState?.status === 'loaded' ? (
								<form className='flex flex-col' onSubmit={handleSubmit}>
									<Card size='sm'>
										<CardHeader>
											<CardTitle>Items</CardTitle>
										</CardHeader>
										<CardContent>
											<ul className='flex flex-col gap-4'>
												{displayedInventory?.length
													? displayedInventory?.map((productInventory) => {
															return (
																<InventoryItem
																	key={productInventory.upc}
																	productInventory={productInventory}
																	onQuantityChange={(quantity) =>
																		updateQuantity(productInventory, quantity)
																	}
																/>
															);
														})
													: 'There are no items to display.'}
											</ul>
										</CardContent>
										{draftInventory ? (
											<CardFooter className='flex justify-end gap-2'>
												<Button
													disabled={saveState?.status === 'saving'}
													variant='outline'
													onClick={() => setDraftInventory(null)}
												>
													Cancel
												</Button>
												<Button
													disabled={saveState?.status === 'saving'}
													type='submit'
												>
													{saveState?.status === 'saving' ? <Spinner /> : null}
													Save
												</Button>
											</CardFooter>
										) : null}
									</Card>
								</form>
							) : loadState?.status === 'error' ? (
								<div>Something went wrong loading your items.</div>
							) : null}
						</Loader>
					</div>
					<AppShell.Footer>
						<div className='flex center justify-center pb-2'>
							<div className='bg-white border-neutral-100 border gap-2 flex items-center p-1 justify-center rounded-4xl shadow-xl'>
								<button
									className='bg-secondary rounded-4xl px-3 py-2 flex flex-col'
									onClick={() => setScanning(true)}
								>
									<HugeiconsIcon icon={Home07Icon} />
								</button>
								<button
									className='px-2 flex flex-col'
									onClick={() => setScanning(true)}
								>
									<HugeiconsIcon icon={Search02Icon} />
								</button>
								<button
									className='px-2 flex flex-col'
									onClick={() => setScanning(true)}
								>
									<HugeiconsIcon icon={ScanBarcode} />
								</button>
							</div>
						</div>
					</AppShell.Footer>
				</div>
			</AppShell>
			<InventoryScanner
				onCancel={handleCancelScannedInventory}
				onSave={handleSaveScannedInventory}
				scanning={scanning}
			/>
		</>
	);
}

export default App;
