import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest runs without globals, so Testing Library can't register its automatic cleanup; do it here.
afterEach(cleanup);

// jsdom has no ResizeObserver (every browser this app targets does); charts measure their width with it.
class ResizeObserverStub {
	public disconnect(): void {
		// Nothing to stop: the stub never observes.
	}
	public observe(): void {
		// jsdom has no layout, so there is no size to report.
	}
	public unobserve(): void {
		// Nothing to stop: the stub never observes.
	}
}

if (!('ResizeObserver' in globalThis)) {
	globalThis.ResizeObserver = ResizeObserverStub;
}
