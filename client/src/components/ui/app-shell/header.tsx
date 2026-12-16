import type { ReactNode } from 'react';

type HeaderProps = {
	logo?: ReactNode;
	navigation?: ReactNode;
};

export function Header({ logo, navigation }: HeaderProps) {
	return (
		<header className='bg-primary px-2 flex items-center text-primary-foreground h-12'>
			<div>{logo}</div>
			<div>{navigation}</div>
		</header>
	);
}
