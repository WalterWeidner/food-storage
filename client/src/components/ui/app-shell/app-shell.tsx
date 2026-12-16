import { SafeArea } from '@/components/ui/safe-area';
import { cn } from 'cn';
import { useCallback, useRef, type ElementType, type ReactNode } from 'react';
import { Footer } from './footer';
import { Header } from './header';
import { AppShellContext } from './context';

type AppShellProps<T extends ElementType = 'div'> = {
	as?: T;
	className?: string;
	children?: ReactNode;
	hidden?: boolean;
};

export function AppShell({ as, className, children, hidden }: AppShellProps) {
	const footerContainerRef = useRef<HTMLDivElement>(null);
	if (!footerContainerRef.current) {
		footerContainerRef.current = document.createElement('div');
	}

	const attachFooter = useCallback(
		(slot: HTMLDivElement | null) => {
			const footerContainer = footerContainerRef.current;
			if (!slot || !footerContainer) return;

			slot.appendChild(footerContainer);

			// React 19 callback-ref cleanup
			return () => footerContainer.remove();
		},
		[footerContainerRef],
	);

	return (
		<AppShellContext.Provider
			value={{ footerContainer: footerContainerRef.current }}
		>
			<SafeArea
				as={as ?? 'div'}
				className={cn({ hidden, flex: !hidden }, 'flex-col h-full', className)}
			>
				<Header logo='Food Storage' />
				<main className='flex flex-col px-2 py-4 grow'>{children}</main>
				<div ref={attachFooter} />
			</SafeArea>
		</AppShellContext.Provider>
	);
}

AppShell.Footer = Footer;
AppShell.Header = Header;
