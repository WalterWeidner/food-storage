import { cn } from 'cn';
import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';

type SafeAreaProps<T extends ElementType = 'div'> = {
	as?: T;
	children?: ReactNode;
} & Omit<ComponentPropsWithRef<T>, 'as' | 'children'>;

export function SafeArea<T extends ElementType = 'div'>({
	as,
	children,
	className,
	...props
}: SafeAreaProps<T>) {
	const Component = as ?? 'div';

	return (
		<Component
			{...props}
			className={cn(
				'pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)]',
				className,
			)}
		>
			{children}
		</Component>
	);
}
