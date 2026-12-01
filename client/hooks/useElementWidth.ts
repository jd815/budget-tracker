import { type RefObject, useEffect, useRef, useState } from 'react';

/** Tracks an element's width, so a chart can draw at real pixel size (crisp text, no stretched SVG). */
export const useElementWidth = <T extends HTMLElement>(fallback = 640): [RefObject<T | null>, number] => {
	const ref = useRef<T>(null);
	const [width, setWidth] = useState(fallback);

	useEffect(() => {
		const element = ref.current;

		if (!element) {
			return undefined;
		}

		const observer = new ResizeObserver(([entry]) => {
			if (entry && entry.contentRect.width > 0) {
				setWidth(Math.floor(entry.contentRect.width));
			}
		});

		observer.observe(element);

		return () => observer.disconnect();
	}, []);

	return [ref, width];
};
