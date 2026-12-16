import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NumberField } from '@base-ui/react/number-field';
import { MinusIcon, PlusIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';

type QuantityInputProps = {
	className?: string;
	defaultValue?: number;
	id?: string;
	name?: string;
	onChange?: (value: number) => void;
	value?: number;
};

export function QuantityInput({
	className,
	defaultValue = 0,
	id,
	name,
	onChange,
	value,
}: QuantityInputProps) {
	return (
		<NumberField.Root
			defaultValue={defaultValue}
			id={id}
			min={0}
			name={name}
			onValueChange={(value) => {
				if (typeof onChange === 'function') {
					onChange(value ?? 0);
				}
			}}
			value={value}
		>
			<NumberField.Group
				className={cn('flex gap-2 items-center align-center', className)}
			>
				<NumberField.Decrement
					render={(props) => (
						<Button size='icon-xs' variant='outline' {...props}>
							<HugeiconsIcon icon={MinusIcon} />
						</Button>
					)}
				/>
				<NumberField.Input
					className='w-15 text-center h-7'
					render={(props) => {
						return <Input {...props} />;
					}}
				/>
				<NumberField.Increment
					render={(props) => (
						<Button size='icon-xs' variant='outline' {...props}>
							<HugeiconsIcon icon={PlusIcon} />
						</Button>
					)}
				/>
			</NumberField.Group>
		</NumberField.Root>
	);
}
