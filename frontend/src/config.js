const configuredBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim();

export const BACKEND_URL =
    (configuredBackendUrl || (import.meta.env.DEV ? "http://localhost:5001" : window.location.origin))
        .replace(/\/$/, "");

export function apiUrl(path) {
    return `${BACKEND_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
