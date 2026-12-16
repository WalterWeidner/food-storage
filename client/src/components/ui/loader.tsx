import { useEffect, useRef, useState, type ReactNode } from 'react';

type LoaderProps = {
	children?: ReactNode;
	loading: boolean;
	renderIndicator: () => ReactNode;
};

export function Loader({ children, loading, renderIndicator }: LoaderProps) {
	const [shouldShowIndicator, setShouldShowIndicator] =
		useState<boolean>(false);

	const timeoutIdRef = useRef<number>(-1);

	useEffect(() => {
		let timeoutId = timeoutIdRef.current;

		if (timeoutId !== -1) {
			clearTimeout(timeoutId);
		}

		if (loading) {
			setShouldShowIndicator(true);
		} else {
			timeoutId = setTimeout(() => {
				setShouldShowIndicator(false);
			}, 1e3);

			timeoutIdRef.current = timeoutId;
		}

		return () => clearTimeout(timeoutId);
	}, [loading]);
	return shouldShowIndicator ? renderIndicator() : children;
}
