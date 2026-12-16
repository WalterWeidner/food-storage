import type { GoogleSession } from './api/google-sheets.types';
import { requestGoogleSession } from './connect-google-sheets';
import { sessionStorageKey } from './constants';

const refreshBufferMs = 60_000;
const listeners = new Set<() => void>();
let session = readStoredSession();
let pending: Promise<GoogleSession> | null = null;
let generation = 0;

function readStoredSession(): GoogleSession | null {
	try {
		const value = JSON.parse(sessionStorage.getItem(sessionStorageKey) || 'null');
		if (value && typeof value.accessToken === 'string' && value.accessToken &&
			typeof value.expiresAt === 'number' && Number.isFinite(value.expiresAt)) {
			return value;
		}
	} catch { /* Missing storage or malformed sessions are treated as signed out. */ }
	return null;
}

function setSession(value: GoogleSession | null) {
	session = value;
	try {
		if (value) sessionStorage.setItem(sessionStorageKey, JSON.stringify(value));
		else sessionStorage.removeItem(sessionStorageKey);
	} catch { /* Session access still works when browser storage is unavailable. */ }
	listeners.forEach((listener) => listener());
}

// UI state only. API callers must use getSession() to obtain a fresh token.
export function getSessionSnapshot() { return session; }
export function subscribeToSession(listener: () => void) {
	listeners.add(listener);
	return () => { listeners.delete(listener); };
}

function authorize(refresh: boolean): Promise<GoogleSession> {
	if (pending) return pending;
	const startedGeneration = generation;
	const request = requestGoogleSession(refresh).then((value) => {
		if (generation !== startedGeneration) throw new Error('Google session was disconnected');
		setSession(value);
		return value;
	}).catch((error: unknown) => {
		if (generation === startedGeneration) setSession(null);
		throw error;
	}).finally(() => {
		if (pending === request) pending = null;
	});
	pending = request;
	return request;
}

export function connect(): Promise<GoogleSession> { return authorize(false); }

export async function getSession(): Promise<GoogleSession> {
	if (pending) return pending;
	if (!session) throw new Error('Connect Google Sheets before making a request');
	if (session.expiresAt > Date.now() + refreshBufferMs) return session;
	return authorize(true);
}

export function disconnect() {
	generation++;
	pending = null;
	setSession(null);
}
