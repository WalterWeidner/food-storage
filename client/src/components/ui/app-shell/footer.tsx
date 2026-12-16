import { useContext, type ReactNode } from 'react';
import { AppShellContext } from './context';

type FooterProps = {
	children: ReactNode;
};

export function Footer({ children }: FooterProps) {
	const { footerContainer } = useContext(AppShellContext);
	console.log(footerContainer);

	return <div className='bottom-0 sticky transition'>{children}</div>;
}
