import { cn } from 'cn';
import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

type FlexProps<T extends ElementType = 'div'> = {
	as?: T;
	children?: ReactNode;
	direction: 'row' | 'column';
} & Omit<ComponentPropsWithRef<T>, 'as' | 'children' | 'className' | 'style'>;

export function FlexProps<T extends ElementType = 'div'>({
	as,
	children,
	direction = 'row',
	...props
}: FlexProps<T>) {
	const Component = as ?? 'div';

	return (
		<Component {...props} className={cn('flex')}>
			{children}
		</Component>
	);
}
