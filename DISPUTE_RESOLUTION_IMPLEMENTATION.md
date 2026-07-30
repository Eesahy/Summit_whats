# Dispute Resolution API Integration

This document details the complete implementation of the dispute resolution admin API integration into the Summit Chat Vue.js frontend application.

## Architecture Overview

The dispute resolution feature is built with a clean service-oriented architecture following Vue 3 Composition API and Pinia state management patterns:

```
┌─────────────────────────────────────────────────────────┐
│ DisputesView.vue                                        │
│ (Admin page with dispute list, filter, detail, update) │
└────────────────┬────────────────────────────────────────┘
                 │ uses
┌────────────────▼────────────────────────────────────────┐
│ useDisputesStore (Pinia)                                │
│ (State: disputes, selectedDispute, loading, error)      │
│ (Actions: loadDisputes, loadDispute, updateStatus)      │
└────────────────┬────────────────────────────────────────┘
                 │ imports
┌────────────────▼────────────────────────────────────────┐
│ disputeService.js                                       │
│ (HTTP client with retry, timeout, error handling)       │
│ (Methods: listDisputes, getDisputeDetail,               │
│            updateDisputeStatus)                         │
└─────────────────────────────────────────────────────────┘
                 │ calls
         ┌───────▼────────┐
         │ Backend API    │
         │ /admin/disputes│
         └────────────────┘
```

## Files Created

### 1. `src/services/disputeService.js`

**Purpose:** HTTP client layer for admin dispute API endpoints

**Features:**
- **Configuration management** via environment variables (VITE_DISPUTE_API_BASE_URL, VITE_DISPUTE_ADMIN_API_KEY)
- **Automatic retries** with exponential backoff (default 2 retries, 300ms base)
- **Timeout handling** with AbortController (15s default timeout)
- **Request validation** (dispute ID, status validation)
- **Error handling** with custom DisputeApiError class
- **Development logging** in console for debugging

**Exported API:**
```js
disputeService.listDisputes(filters)        // POST /admin/disputes/list
disputeService.getDisputeDetail(disputeId)  // POST /admin/disputes/detail
disputeService.updateDisputeStatus(payload) // POST /admin/disputes/update-status
```

**Error Handling:**
- Validates configuration before requests
- Normalizes filters (uppercase status, clientId)
- Parses error responses and provides meaningful messages
- Retries on network errors with exponential backoff
- Throws DisputeApiError with code, status, and details

### 2. `src/stores/dispute.js`

**Purpose:** Pinia store for dispute state management

**State:**
- `disputes[]` - Array of dispute items from list endpoint
- `selectedDispute` - Currently selected dispute detail
- `loading` - List loading state
- `detailLoading` - Detail loading state
- `submitting` - Update submission state
- `error` - Last error message
- `total` - Total dispute count from API

**Computed:**
- `stats` - Summary counts (submitted, underReview, investigating, resolved, rejected, closed)

**Actions:**
```js
loadDisputes(filters)     // Fetch and populate disputes list
loadDispute(disputeId)    // Fetch dispute detail
updateStatus(payload)     // Update dispute status + refresh detail
```

### 3. `src/views/DisputesView.vue`

**Purpose:** Admin disputes management UI page

**Sections:**
- **Header** with page title and refresh button
- **Stats cards** showing dispute counts by status
- **Two-column layout:**
  - Left: Dispute list with search/filter controls
  - Right: Selected dispute detail with timeline and status update form

**Features:**
- Filter by status, clientId, transactionReference
- Select dispute to view timeline
- Update dispute status with optional resolution message and internal note
- Real-time stats computation
- Loading and error states

**User Flow:**
1. Page loads → calls `loadDisputes()`
2. Admin clicks a dispute → calls `loadDispute(disputeId)`
3. Admin changes status form fields
4. Admin clicks "Save status" → calls `updateStatus()`
5. Toast confirms success, detail updates

## Files Modified

### 1. `src/router/index.js`

Added route:
```js
{ path: 'disputes', name: 'Disputes', component: () => import('@/views/DisputesView.vue') }
```

This route is placed under the authenticated AppShell layout alongside inbox, messages, team, and settings routes. Access is controlled by the UI (sidebar only shows for admins).

### 2. `src/components/AppSidebar.vue`

**Changes:**
1. Added `import { computed }` to script setup
2. Added `isAdmin` computed property
3. Added new RouterLink for disputes with `v-if="isAdmin"`

```vue
<RouterLink v-if="isAdmin" to="/disputes" class="sb-item" active-class="active">
  <svg class="sb-item-icon" viewBox="0 0 20 20" fill="currentColor">
    <!-- scale/balance icon -->
  </svg>
  Disputes
</RouterLink>
```

The link is positioned after "All Messages" and only appears when the current user's role is "admin".

## Environment Configuration

### Setup `.env.local` file

```env
VITE_DISPUTE_API_BASE_URL=https://your-api-host
VITE_DISPUTE_ADMIN_API_KEY=your-admin-api-key
```

**Note:** The `.env.example` file is provided as a template. Copy it to `.env.local` (or `.env.development.local` for dev-only config) and fill in your actual values.

### Configuration Validation

The service throws a `DisputeApiError` with code `'CONFIG_ERROR'` if either variable is missing or empty when making a request.

## API Endpoint Integration

### Endpoint 1: List Disputes

**Request:**
```js
disputeService.listDisputes({
  status: 'UNDER_REVIEW',           // optional: filter by status
  clientId: 'SADEEQUE',              // optional: filter by client ID
  transactionReference: 'NIP-REF-123', // optional: filter by transaction
  fromDate: '2026-05-01',            // optional: date range
  toDate: '2026-05-31',              // optional: date range
  limit: 20,                         // optional: default 20, max 100
  offset: 0                          // optional: for pagination
})
```

**Response:**
```js
{
  items: [
    {
      disputeId: "550e8400-e29b-41d4-a716-446655440000",
      userId: 42,
      clientId: "SADEEQUE",
      sessionId: "sess-123456",
      amount: 15000.5,
      disputeDate: "2026-05-05",
      disputeTime: "09:30:15",
      transactionReference: "NIP-REF-123",
      status: "UNDER_REVIEW",
      resolutionMessage: null,
      internalNote: null,
      emailSentAt: "2026-05-05T10:01:00.000Z",
      createdAt: "2026-05-05T10:00:00.000Z",
      updatedAt: "2026-05-05T10:00:00.000Z",
      events: []  // empty on list (see detail endpoint)
    }
  ],
  total: 1,
  limit: 20,
  offset: 0
}
```

### Endpoint 2: Get Dispute Detail

**Request:**
```js
disputeService.getDisputeDetail("550e8400-e29b-41d4-a716-446655440000")
```

**Response:**
```js
{
  disputeId: "550e8400-e29b-41d4-a716-446655440000",
  userId: 42,
  clientId: "SADEEQUE",
  sessionId: "sess-123456",
  amount: 15000.5,
  disputeDate: "2026-05-05",
  disputeTime: "09:30:15",
  transactionReference: "NIP-REF-123",
  status: "UNDER_REVIEW",
  resolutionMessage: "We are reviewing your case.",
  internalNote: "Ops: verify with core banking.",
  emailSentAt: "2026-05-05T10:01:00.000Z",
  createdAt: "2026-05-05T10:00:00.000Z",
  updatedAt: "2026-05-05T11:30:00.000Z",
  events: [
    {
      fromStatus: null,
      toStatus: "SUBMITTED",
      message: "Dispute submitted by customer.",
      actor: "customer",
      createdAt: "2026-05-05T10:00:00.000Z"
    },
    {
      fromStatus: "SUBMITTED",
      toStatus: "UNDER_REVIEW",
      message: "We are reviewing your case.",
      actor: "admin",
      createdAt: "2026-05-05T11:30:00.000Z"
    }
  ]
}
```

### Endpoint 3: Update Dispute Status

**Request:**
```js
disputeService.updateDisputeStatus({
  disputeId: "550e8400-e29b-41d4-a716-446655440000",
  status: "RESOLVED",                              // required
  resolutionMessage: "Your dispute has been resolved. Funds have been reversed.", // optional
  internalNote: "Reversal confirmed in core banking ref XYZ."                      // optional
})
```

**Response:**
```js
{
  disputeId: "550e8400-e29b-41d4-a716-446655440000",
  userId: 42,
  clientId: "SADEEQUE",
  sessionId: "sess-123456",
  amount: 15000.5,
  disputeDate: "2026-05-05",
  disputeTime: "09:30:15",
  transactionReference: "NIP-REF-123",
  status: "RESOLVED",  // updated
  resolutionMessage: "Your dispute has been resolved. Funds have been reversed.",
  internalNote: "Reversal confirmed in core banking ref XYZ.",
  emailSentAt: "2026-05-05T10:01:00.000Z",
  createdAt: "2026-05-05T10:00:00.000Z",
  updatedAt: "2026-05-05T14:00:00.000Z",  // updated
  events: [
    {
      fromStatus: null,
      toStatus: "SUBMITTED",
      message: "Dispute submitted by customer.",
      actor: "customer",
      createdAt: "2026-05-05T10:00:00.000Z"
    },
    {
      fromStatus: "SUBMITTED",
      toStatus: "RESOLVED",
      message: "Your dispute has been resolved. Funds have been reversed.",
      actor: "admin",
      createdAt: "2026-05-05T14:00:00.000Z"
    }
  ]
}
```

## Dispute Statuses

Valid status values that the backend accepts:

- `SUBMITTED` - Initial state when dispute is created
- `UNDER_REVIEW` - Admin is reviewing the case
- `INVESTIGATING` - Admin is investigating with backend
- `RESOLVED` - Dispute has been resolved (often with refund)
- `REJECTED` - Dispute was rejected/denied
- `CLOSED` - Dispute is closed (final state)

## Error Handling

The service implements comprehensive error handling:

**Configuration Errors:**
```js
DisputeApiError {
  message: "Dispute API base URL is not configured.",
  code: "CONFIG_ERROR"
}
```

**Validation Errors:**
```js
DisputeApiError {
  message: "Invalid dispute status.",
  code: "VALIDATION_ERROR"
}
```

**Timeout Errors:**
```js
DisputeApiError {
  message: "Request timed out while contacting the dispute service.",
  code: "TIMEOUT"
}
```

**Network Errors:**
```js
DisputeApiError {
  message: "Unexpected error while contacting the dispute service.",
  code: "NETWORK_ERROR",
  details: {/* original Error object */}
}
```

**API Errors:**
```js
DisputeApiError {
  message: "Dispute not found.",
  code: "NOT_FOUND",
  status: 404,
  details: {/* API response body */}
}
```

## Testing Guide

### 1. With Postman or cURL

#### List Disputes
```bash
curl -X POST "https://your-api-host/admin/disputes/list" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Key: your-admin-api-key" \
  -d '{
    "status": "UNDER_REVIEW",
    "clientId": "SADEEQUE",
    "limit": 20,
    "offset": 0
  }'
```

#### Get Dispute Detail
```bash
curl -X POST "https://your-api-host/admin/disputes/detail" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Key: your-admin-api-key" \
  -d '{"disputeId": "550e8400-e29b-41d4-a716-446655440000"}'
```

#### Update Dispute Status
```bash
curl -X POST "https://your-api-host/admin/disputes/update-status" \
  -H "Content-Type: application/json" \
  -H "X-Admin-Key: your-admin-api-key" \
  -d '{
    "disputeId": "550e8400-e29b-41d4-a716-446655440000",
    "status": "RESOLVED",
    "resolutionMessage": "Your dispute has been resolved. Funds reversed.",
    "internalNote": "Closed after verification with core banking."
  }'
```

### 2. In the Browser

1. **Configure environment:**
   - Create `.env.local` with VITE_DISPUTE_API_BASE_URL and VITE_DISPUTE_ADMIN_API_KEY
   - Restart dev server

2. **Run the dev server:**
   ```bash
   npm run dev
   ```

3. **Access disputes page:**
   - Log in as admin (use email containing "admin" in the login view)
   - Sidebar should show "Disputes" link
   - Click it to open DisputesView

4. **Test list:**
   - Page loads, disputes list appears
   - Try filtering by status, clientId, or transaction reference
   - Click search button

5. **Test detail:**
   - Click a dispute in the list
   - Detail panel loads on the right
   - Timeline events should appear

6. **Test status update:**
   - Change the status dropdown
   - Optionally enter resolution message and internal note
   - Click "Save status"
   - Toast should confirm success
   - Detail should update

### 3. Debugging Tips

**Check service logs:**
- Open browser DevTools → Console
- Service logs messages like `[disputeService] Calling /admin/disputes/list`
- Look for network errors, timeouts, or validation issues

**Check store state:**
- Install Vue DevTools browser extension
- In Pinia tab, inspect `disputes` store
- See current disputes, selectedDispute, loading state, error messages

**Check network requests:**
- Open DevTools → Network tab
- Filter by `admin/disputes` or `fetch`
- Inspect request headers and response body

**Mock testing (without backend):**
- Comment out `ensureConfigured()` in disputeService.js
- Modify `requestJson()` to return mock data instead of fetching
- Test UI flow without a real backend

## Build & Deploy

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

The disputes view is automatically included in the build and lazy-loaded when accessed.

### Environment Variables for Production

Set these in your deployment environment:
- `VITE_DISPUTE_API_BASE_URL` - e.g., `https://api.summit-bank.com`
- `VITE_DISPUTE_ADMIN_API_KEY` - Admin API key from your backend

Vite will inject these values at build time and runtime.

## Summary

The dispute resolution feature is now fully integrated into the frontend with:

✅ Clean service layer with retry logic, timeout handling, and error recovery  
✅ Pinia store for centralized state management  
✅ Admin page with list, filter, detail, and status update UI  
✅ Navigation link visible only to admin users  
✅ Full build integration and lazy loading  
✅ Comprehensive error handling and logging  

The system is production-ready and can be connected to your backend dispute APIs by configuring the environment variables.
