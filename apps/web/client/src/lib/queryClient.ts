import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { getAuthToken } from "./auth-simple";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function apiRequest(
  methodOrUrl: string,
  pathOrData?: string | unknown | undefined,
  data?: unknown | undefined,
): Promise<Response> {
  // Handle both old and new parameter formats
  let method: string;
  let pathOrUrl: string;
  let requestData: unknown | undefined;

  if (typeof pathOrData === 'string') {
    // New format: method, url, data
    method = methodOrUrl;
    pathOrUrl = pathOrData;
    requestData = data;
  } else {
    // Old format: url, data (method defaults to GET)
    method = "GET";
    pathOrUrl = methodOrUrl;
    requestData = pathOrData;
  }

  const authHeaders = await getAuthHeaders();
  const headers = {
    ...authHeaders,
    ...(requestData ? { "Content-Type": "application/json" } : {}),
  };

  console.log(`Sending ${method} request to ${pathOrUrl}:`, requestData);
  const res = await fetch(pathOrUrl, {
    method,
    headers,
    body: requestData ? JSON.stringify(requestData) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const authHeaders = await getAuthHeaders();
    
    const res = await fetch(queryKey[0] as string, {
      headers: authHeaders,
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: (failureCount, error) => {
        // Don't retry on 401 or 403 errors
        if (error.message.includes('401') || error.message.includes('403')) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
