import { LoaderCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { cn } from 'cn';

function Spinner({
	className,
	...props
}: Omit<React.ComponentProps<'svg'>, 'strokeWidth'>) {
	return (
		<HugeiconsIcon
			icon={LoaderCircleIcon}
			data-slot='spinner'
			role='status'
			aria-label='Loading'
			className={cn('size-4 animate-spin', className)}
			{...props}
		/>
	);
}

export { Spinner };
