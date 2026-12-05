export type WebsiteCheckReason =
  | 'unreachable'
  | 'http_404'
  | 'http_5xx'
  | 'cross_domain_redirect'
  | 'http_error';

export type WebsiteCheckResult =
  | { ok: true; status: number; finalUrl?: string }
  | { ok: false; reason: WebsiteCheckReason; detail: string; status?: number };

const REQUEST_TIMEOUT_MS = 12_000;

const normalizeHost = (hostname: string): string =>
  hostname.toLowerCase().replace(/^www\./, '');

const isRedirectStatus = (status: number): boolean =>
  status >= 300 && status < 400;

const classifyHttpStatus = (
  status: number,
): Extract<WebsiteCheckResult, { ok: false }> | null => {
  if (status === 404 || status === 410) {
    return {
      ok: false,
      reason: 'http_404',
      detail: `HTTP ${status}`,
      status,
    };
  }
  if (status >= 500) {
    return {
      ok: false,
      reason: 'http_5xx',
      detail: `HTTP ${status}`,
      status,
    };
  }
  if (status >= 400) {
    return {
      ok: false,
      reason: 'http_error',
      detail: `HTTP ${status}`,
      status,
    };
  }
  return null;
};

const resolveRedirectUrl = (
  location: string | null,
  baseUrl: string,
): string | null => {
  if (!location) return null;
  try {
    return new URL(location, baseUrl).href;
  } catch {
    return null;
  }
};

const fetchManual = async (
  url: string,
  method: 'HEAD' | 'GET',
): Promise<Response> =>
  fetch(url, {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'user-agent': 'protectorescat-website-check/1.0',
      accept: '*/*',
    },
  });

/**
 * Probes a website URL for reachability, HTTP errors, and cross-domain redirects.
 * Same-host redirects (http→https, www, path) are treated as OK.
 */
export const checkWebsite = async (
  website: string,
): Promise<WebsiteCheckResult> => {
  let currentUrl = website;
  let originalHost: string;

  try {
    originalHost = normalizeHost(new URL(website).hostname);
  } catch (error) {
    return {
      ok: false,
      reason: 'unreachable',
      detail: `Invalid URL: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  const tryMethod = async (
    method: 'HEAD' | 'GET',
  ): Promise<WebsiteCheckResult> => {
    // Follow a small number of same-host redirects manually.
    for (let hop = 0; hop < 5; hop += 1) {
      let response: Response;
      try {
        response = await fetchManual(currentUrl, method);
      } catch (error) {
        return {
          ok: false,
          reason: 'unreachable',
          detail:
            error instanceof Error ? error.message : `Request failed: ${error}`,
        };
      }

      if (method === 'HEAD' && (response.status === 405 || response.status === 501)) {
        return tryMethod('GET');
      }

      if (isRedirectStatus(response.status)) {
        const nextUrl = resolveRedirectUrl(
          response.headers.get('location'),
          currentUrl,
        );
        if (!nextUrl) {
          return {
            ok: false,
            reason: 'unreachable',
            detail: `Redirect ${response.status} without a usable Location header`,
            status: response.status,
          };
        }

        let nextHost: string;
        try {
          nextHost = normalizeHost(new URL(nextUrl).hostname);
        } catch (error) {
          return {
            ok: false,
            reason: 'unreachable',
            detail: `Invalid redirect Location: ${error instanceof Error ? error.message : String(error)}`,
            status: response.status,
          };
        }

        if (nextHost !== originalHost) {
          return {
            ok: false,
            reason: 'cross_domain_redirect',
            detail: `${currentUrl} → ${nextUrl}`,
            status: response.status,
          };
        }

        currentUrl = nextUrl;
        continue;
      }

      const httpProblem = classifyHttpStatus(response.status);
      if (httpProblem) return httpProblem;

      return { ok: true, status: response.status, finalUrl: currentUrl };
    }

    return {
      ok: false,
      reason: 'unreachable',
      detail: 'Too many same-host redirects',
    };
  };

  return tryMethod('HEAD');
};
