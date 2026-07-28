import axios from "axios";

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(undefined);
  });
  failedQueue = [];
};

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only true auth *mutations* are excluded from the refresh-retry flow:
    // - /refresh/ must be excluded or a failed refresh would try to refresh itself (infinite loop).
    // - /login/ and /settings/(password-type endpoints) 401s mean "wrong credentials", not "stale token" — retrying would be wrong.
    const isAuthMutation =
      originalRequest.url?.includes("/api/auth/refresh/") ||
      originalRequest.url?.includes("/api/auth/login/") ||
      originalRequest.url?.includes("/api/auth/settings/");

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthMutation) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use standard axios to perform the token refresh. This completely isolates
        // the refresh request from the instance interceptors, killing infinite loop loops.
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL || ""}/api/auth/refresh/`,
          {},
          { withCredentials: true }
        );

        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        isRefreshing = false;
        failedQueue = [];

        // No forced navigation here. This request could be coming from
        // anywhere — including a background /me/ check on the public home
        // page — and a hard `window.location.href` redirect used to fire
        // unconditionally on any failed refresh, yanking users off pages
        // that never needed a redirect at all (e.g. "/" with a stale
        // cookie, which should just render the logged-out marketing view).
        //
        // AuthProvider's /me/ query already resolves to `user: null` on
        // 401, which correctly drives:
        //   - the home page ("/") to render marketing content instead of
        //     the dashboard
        //   - ProtectedRoute to redirect to /login via router.replace,
        //     but only for routes that actually require auth
        //
        // Let the caller's own error handling decide what to do instead
        // of forcing navigation from this shared interceptor.

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

function extractMessages(value: unknown): string[] {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed ? [trimmed] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap(extractMessages);
  }
  if (value !== null && typeof value === "object") {
    return Object.values(value).flatMap(extractMessages);
  }
  return [];
}

function sanitize(msg: string): string {
  const clean = msg
    .replace(/^(ValidationError|IntegrityError|TypeError|ValueError|KeyError|AttributeError|Error):\s*/i, "")
    .replace(/\s+at\s+\w[\w./\\]+:\d+.*/s, "") // JS stack trace tail
    .replace(/Traceback \(most recent call last\)[\s\S]*/i, "")  // Python traceback
    .trim();

  // Optimized safety check: Avoid filtering out genuine validation text containing "None", "null", or structural words
  if (/Traceback|Stack\s+trace|(?:\w+\.py",\s+line\s+\d+)/i.test(clean) || clean.length === 0) {
    return "";
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function statusMessage(status: number): string {
  switch (status) {
    case 400: return "Please check your input and try again.";
    case 401: return "Your session has expired. Please log in again.";
    case 403: return "You don't have permission to do that.";
    case 404: return "The requested resource was not found.";
    case 405: return "This action isn't allowed here. Please refresh and try again.";
    case 408: return "The request timed out. Please try again.";
    case 409: return "A conflict occurred. The resource may already exist.";
    case 410: return "This resource is no longer available.";
    case 413: return "The file or data you sent is too large.";
    case 415: return "Unsupported file type.";
    case 422: return "The server couldn't process your request. Please check your input.";
    case 429: return "Too many requests. Please wait a moment and try again.";
    case 500: return "Server error. Please try again in a moment.";
    case 502: return "AI service is temporarily unavailable. Please try again in a moment.";
    case 503: return "AI service is temporarily unavailable. Please try again in a moment.";
    case 504: return "The request timed out. Please try again.";
    default:
      if (status >= 400 && status < 500) return "Request error. Please check your input and try again.";
      if (status >= 500 && status < 600) return "Server error. Please try again in a moment.";
      return "Something went wrong. Please try again.";
  }
}

export function parseBackendError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "You appear to be offline. Check your connection and try again.";
    }

    const data = error.response?.data;
    const status = error.response?.status;

    // 1. Core Intercept: Trap raw Django validation issues before they hit the general sanitizer
    if (data) {
      const dataString = typeof data === "string" ? data : JSON.stringify(data);
      if (dataString.includes("Expected a dictionary, but got list")) {
        return "The server received data in an unexpected format. Please refresh the page and try again.";
      }
    }

    // 2. Standard Framework Parsing Strategy
    if (data && typeof data === "object") {
      const candidates = [
        data.errors,
        data.error,
        data.detail,
        data.non_field_errors,
        data.message,
      ].filter(Boolean);

      for (const candidate of candidates) {
        const messages = extractMessages(candidate).map(sanitize).filter(Boolean);
        if (messages.length > 0) return messages.join(" ");
      }

      const bodyMessages = extractMessages(data).map(sanitize).filter(Boolean);
      if (bodyMessages.length > 0) return bodyMessages.join(" ");
    }

    return statusMessage(status ?? 0);
  }

  if (error instanceof Error) {
    const clean = sanitize(error.message);
    return clean || "Something went wrong. Please try again.";
  }

  return "Something went wrong. Please try again.";
}

export default api;