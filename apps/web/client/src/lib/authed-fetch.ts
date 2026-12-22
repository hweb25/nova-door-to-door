import { getAuthToken } from "./auth-simple";

// Adds the login token to same-origin /api calls that don't already carry one,
// so components calling fetch() directly are authenticated like apiRequest().
export function installAuthedFetch() {
  const originalFetch = window.fetch.bind(window);

  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const token = getAuthToken();
    const url = new URL(input instanceof Request ? input.url : input, window.location.href);
    if (!token || url.origin !== window.location.origin || !url.pathname.startsWith("/api/")) {
      return originalFetch(input, init);
    }

    const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
    if (!headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return originalFetch(input, { ...init, headers });
  };
}
