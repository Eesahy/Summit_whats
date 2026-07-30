// =============================================================================
// disputeService.js
//
// This module is the API client for the Dispute Resolution feature. It handles:
//   1. Fetching and caching an OAuth access token from the bank's auth server
//   2. Making authenticated requests to the dispute endpoints (list/detail/update)
//   3. Retrying failed requests with a short backoff delay
//   4. Wrapping all errors in a consistent DisputeApiError type
//
// The two endpoint "families" it talks to are:
//   - Auth endpoints, prefixed with AUTH_API_PREFIX  (e.g. /api/v1/auth/token)
//   - Dispute endpoints, prefixed with DISPUTE_API_PREFIX (e.g. /mobile/admin/disputes/list)
// =============================================================================
 
// --- Configuration constants -------------------------------------------------
 
// How long (in milliseconds) we wait for a single request before giving up and aborting it.

const DEFAULT_TIMEOUT_MS = 15000
const DEFAULT_RETRIES = 2
const DISPUTE_API_PREFIX = '/mobile'
const AUTH_API_PREFIX = '/api/v1'
const TOKEN_EXPIRY_BUFFER_MS = 60 * 1000
const ALLOWED_DISPUTE_STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'INVESTIGATING', 'RESOLVED', 'REJECTED', 'CLOSED']

// How many extra attempts we make if a request fails (network error, timeout, etc.)
// before finally throwing. 2 retries = up to 3 total attempts per call.
// Path prefix for all dispute-related endpoints (list, detail, update-status).
// This must match whatever prefix your dev proxy (vite.config.js) is configured
// to intercept and forward to the real bank server.
// Path prefix for authentication endpoints (currently just the token endpoint).
// Safety margin (60 seconds) subtracted from a token's real expiry time.
// We treat a token as "expired" a little early so we never start a request
// with a token that might expire mid-flight.
// Used to validate input locally before ever making a network call.

// --- Token cache --------------------------------------------------------------
// Access tokens are valid for a while (minutes/hours), so we don't want to fetch
// a brand-new one on every single API call. This object remembers the current
// token, when it expires, and (if a token request is currently in progress)
// the in-flight promise for that request.
let tokenCache = {
  accessToken: '',
  expiresAt: 0,
  pendingRequest: null,
}

// --- Custom error type ---------------------------------------------------------
// Instead of throwing plain Error objects everywhere, we throw this specialized
// error so calling code (e.g. the Pinia store) can inspect `.code`, `.status`,
// and `.details` rather than parsing the error message text.

class DisputeApiError extends Error {
  constructor(message, options = {}) {
    super(message)
    this.name = 'DisputeApiError'
    this.code = options.code || 'DISPUTE_API_ERROR'
    this.status = options.status || null
    this.details = options.details || null
  }
}

// --- Reading configuration from .env --------------------------------------------
// Vite only exposes environment variables to browser code if they're prefixed
// with VITE_. These four values come straight from the project's .env file.

function getConfig() {
  const adminKey = import.meta.env.VITE_DISPUTE_ADMIN_API_KEY?.trim() || ''
  const clientId = import.meta.env.VITE_DISPUTE_CLIENT_ID?.trim() || ''
  const clientSecret = import.meta.env.VITE_DISPUTE_CLIENT_SECRET?.trim() || ''
  return { adminKey, clientId, clientSecret }
}

// Small logging helper. Only logs in development mode (import.meta.env.DEV),
// so these console logs won't spam production builds.

function log(level, message, payload) {
  if (import.meta.env.DEV) {
    console[level](`[disputeService] ${message}`, payload || '')
  }
}

// Builds a full relative path for a dispute endpoint, e.g.
// buildDisputeUrl('/admin/disputes/list') -> '/mobile/admin/disputes/list'
// This relative (not absolute) path is what lets the Vite dev proxy intercept
// and forward the request server-side, avoiding browser CORS restrictions.

function buildDisputeUrl(path) {
  return `${DISPUTE_API_PREFIX}${path}`
}

function buildAuthUrl(path) {
  return `${AUTH_API_PREFIX}${path}`
}

// Normalizes filter values before sending them to the dispute list endpoint

function normalizeFilters(filters = {}) {
  const payload = { ...filters }
  if (payload.status) payload.status = String(payload.status).toUpperCase()
  if (payload.clientId) payload.clientId = String(payload.clientId).toUpperCase()
  if (payload.transactionReference) payload.transactionReference = String(payload.transactionReference)
  return payload
}

// Fail-fast check: throws a clear, specific error immediately if any required
// config value is missing, rather than letting a blank credential cause a
// confusing failure later, deep inside a fetch call.

function ensureConfigured() {
  const { adminKey, clientId, clientSecret } = getConfig()
  if (!adminKey) throw new DisputeApiError('Dispute admin API key is not configured.', { code: 'CONFIG_ERROR' })
  if (!clientId) throw new DisputeApiError('Dispute auth client ID is not configured.', { code: 'CONFIG_ERROR' })
  if (!clientSecret) throw new DisputeApiError('Dispute auth client secret is not configured.', { code: 'CONFIG_ERROR' })
}

// Simple promise-based delay, used between retry attempts.

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function getErrorMessage(payload, fallback) {
  if (payload?.message) return payload.message
  if (payload?.error?.message) return payload.error.message
  return fallback
}

// Reads the raw text of a fetch Response and attempts to parse it as JSON.

async function parseResponse(response) {
  const responseText = await response.text()
  if (!responseText) return null

  try {
    return JSON.parse(responseText)
  } catch {
    return { message: responseText }
  }
}

// Returns true if we have a cached token AND it won't expire within the next
function isTokenFresh() {
  return tokenCache.accessToken && Date.now() < tokenCache.expiresAt - TOKEN_EXPIRY_BUFFER_MS
}

// Wipes the token cache completely. Called when a token request fails, or
// when the server responds 401 (suggesting the cached token is no longer valid),
// so the next call is forced to fetch a brand-new token instead of reusing a bad one.

function clearTokenCache() {
  tokenCache = {
    accessToken: '',
    expiresAt: 0,
    pendingRequest: null,
  }
}

// -----------------------------------------------------------------------------
// requestAccessToken()

async function requestAccessToken({ timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  ensureConfigured()

  if (isTokenFresh()) return tokenCache.accessToken
  if (tokenCache.pendingRequest) return tokenCache.pendingRequest

  const { clientId, clientSecret } = getConfig()
  const url = buildAuthUrl('/auth/token')

  // Build the request body as URL-encoded form data (application/x-www-form-urlencoded),
  // which is the format OAuth token endpoints conventionally expect.

  const form = new URLSearchParams()
  form.set('client_id', clientId)
  form.set('client_secret', clientSecret)
  form.set('grant_type', 'client_credentials')

  tokenCache.pendingRequest = (async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      log('info', 'Requesting dispute access token')

      const response = await fetch('http://172.29.104.10:30000/api/v1/auth/token', {
        
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form,
        signal: controller.signal,
      })

      const responsePayload = await parseResponse(response)

      if (!response.ok || !responsePayload?.access_token) {
        throw new DisputeApiError(getErrorMessage(responsePayload, 'Unable to get dispute access token.'), {
          status: response.status,
          code: responsePayload?.error || responsePayload?.code || 'TOKEN_ERROR',
          details: responsePayload,
        })
      }

      tokenCache.accessToken = responsePayload.access_token
      tokenCache.expiresAt = Date.now() + Number(responsePayload.expires_in || 0) * 1000
      return tokenCache.accessToken
    } catch (error) {
      clearTokenCache()

      if (error.name === 'AbortError') {
        throw new DisputeApiError('Request timed out while getting a dispute access token.', { code: 'TIMEOUT' })
      }
      if (error instanceof DisputeApiError) throw error

      throw new DisputeApiError('Unexpected error while getting a dispute access token.', {
        code: 'TOKEN_NETWORK_ERROR',
        details: error,
      })
    } finally {
      clearTimeout(timer)
      tokenCache.pendingRequest = null
    }
  })()

  return tokenCache.pendingRequest
}

// -----------------------------------------------------------------------------
// fetchJson()
//
// The shared engine behind listDisputes / getDisputeDetail / updateDisputeStatus.
// Handles:
//   - Getting a valid access token before every call
//   - Attaching both required auth headers (Bearer token + admin API key)
//   - Retrying on failure with a short increasing delay between attempts
//   - Automatically clearing a bad cached token on a 401 response, so the
//     very next retry attempt fetches a brand-new one

async function fetchJson(path, { method = 'POST', body, timeoutMs = DEFAULT_TIMEOUT_MS, retries = DEFAULT_RETRIES } = {}) {
  ensureConfigured()
  const { adminKey } = getConfig()
  const url = buildDisputeUrl(path)

  let lastError = null

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const accessToken = await requestAccessToken({ timeoutMs })
      const headers = {
        'Content-Type': 'application/json',
        'X-Admin-Key': '$TRAWH@TsMobile',
        Authorization: `Bearer ${accessToken}`,
      }

      log('info', `Calling ${method} ${path}`, { attempt: attempt + 1, body })

      const response = await fetch(url, {
        method,
        headers,
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        signal: controller.signal,
      })

      const responsePayload = await parseResponse(response)

      if (!response.ok) {
        if (response.status === 401 && attempt < retries) {
          clearTokenCache()
        }

        throw new DisputeApiError(getErrorMessage(responsePayload, 'Dispute request failed.'), {
          status: response.status,
          code: responsePayload?.code || 'DISPUTE_API_ERROR',
          details: responsePayload,
        })
      }

      if (responsePayload?.success === false) {
        throw new DisputeApiError(getErrorMessage(responsePayload, 'Dispute request failed.'), {
          code: responsePayload?.code || 'DISPUTE_API_ERROR',
          details: responsePayload,
        })
      }

      log('info', `${method} ${path} succeeded`, responsePayload)
      return responsePayload?.data ?? responsePayload
    } catch (error) {
      if (error.name === 'AbortError') {
        lastError = new DisputeApiError('Request timed out while contacting the dispute service.', { code: 'TIMEOUT' })
      } else if (error instanceof DisputeApiError) {
        lastError = error
      } else {
        lastError = new DisputeApiError('Unexpected error while contacting the dispute service.', {
          code: 'NETWORK_ERROR',
          details: error,
        })
      }

      if (attempt < retries) {
        const backoffMs = 300 * (attempt + 1)
        log('warn', `Retrying ${method} ${path} in ${backoffMs}ms`, lastError.message)
        await sleep(backoffMs)
      }
    } finally {
      clearTimeout(timer)
    }
  }

  throw lastError
}

// -----------------------------------------------------------------------------
// Public functions — these are the actual API this module exposes to the rest
// of the app (e.g. the Pinia store). Each is a thin wrapper around fetchJson(),
// with input validation performed up front so obviously-bad input is rejected
// locally with a clear message, instead of wasting a network round trip.
// -----------------------------------------------------------------------------
 
// Fetches a (possibly filtered) list of disputes.

async function listDisputes(filters = {}) {
  return fetchJson('/admin/disputes/list', {
    method: 'POST',
    body: normalizeFilters(filters),
  })
}

// Fetches full details for a single dispute by its ID.

async function getDisputeDetail(disputeId) {
  if (!disputeId) {
    throw new DisputeApiError('A dispute ID is required.', { code: 'VALIDATION_ERROR' })
  }

  return fetchJson('/admin/disputes/detail', {
    method: 'POST',
    body: { disputeId },
  })
}

// Updates a dispute's status (e.g. moving it from SUBMITTED to RESOLVED),
// optionally including a resolution message and/or an internal note.

async function updateDisputeStatus(payload = {}) {
  if (!payload.disputeId) {
    throw new DisputeApiError('A dispute ID is required.', { code: 'VALIDATION_ERROR' })
  }
  if (!payload.status) {
    throw new DisputeApiError('A dispute status is required.', { code: 'VALIDATION_ERROR' })
  }

  // Normalize to uppercase and validate against the allowed list BEFORE sending
  // anything to the server — catches typos/invalid values locally.

  const status = String(payload.status).toUpperCase()
  if (!ALLOWED_DISPUTE_STATUSES.includes(status)) {
    throw new DisputeApiError('Invalid dispute status.', { code: 'VALIDATION_ERROR' })
  }

  return fetchJson('/admin/disputes/update-status', {
    method: 'POST',
    body: {
      disputeId: payload.disputeId,
      status,
      // Only include these fields in the request body if they were actually provided.
      ...(payload.resolutionMessage !== undefined ? { resolutionMessage: payload.resolutionMessage } : {}),
      ...(payload.internalNote !== undefined ? { internalNote: payload.internalNote } : {}),
    },
  })
}

// --- Exports -------------------------------------------------------------------
// Named exports (for `import { listDisputes } from ...` style usage),
// plus a default export object bundling everything together for convenience.

export {
  ALLOWED_DISPUTE_STATUSES,
  DisputeApiError,
  listDisputes,
  getDisputeDetail,
  updateDisputeStatus,
}
export const disputeService = {
  listDisputes,
  getDisputeDetail,
  updateDisputeStatus,
}
export default disputeService