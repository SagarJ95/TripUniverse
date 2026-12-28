const USER_DETAILS_API_URL = '/api/user/details';
const USER_DETAILS_UPDATE_API_URL = '/api/user/details/update';
const CSRF_HEADERS = { 'X-Requested-With': 'TripUniverse' };

export interface ApiUserDetails {
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
}

export class UserAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserAuthError';
  }
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractApiError(data: unknown, rawText: string, fallback: string): string {
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const obj = data as Record<string, unknown>;
    if (obj.error && typeof obj.error === 'object') {
      const errObj = obj.error as Record<string, unknown>;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        return errObj.message;
      }
    }
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
    if (typeof obj.msg === 'string' && obj.msg.trim()) return obj.msg;
    if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
    if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      const joined = obj.errors
        .map((e) => (typeof e === 'string' ? e : ''))
        .filter(Boolean)
        .join(', ');
      if (joined) return joined;
    }
  }
  const cleanText = stripHtml(rawText);
  if (cleanText) return cleanText.slice(0, 180);
  return fallback;
}

async function parseJsonResponse(response: Response) {
  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }
  const json =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  return { res: response, rawText, parsed, json };
}

function extractUserRecord(parsed: unknown): ApiUserDetails {
  const root =
    parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  const dataNode = root.data;
  const record = Array.isArray(dataNode)
    ? dataNode[0] && typeof dataNode[0] === 'object'
      ? (dataNode[0] as Record<string, unknown>)
      : root
    : dataNode && typeof dataNode === 'object'
      ? (dataNode as Record<string, unknown>)
      : root;

  return {
    first_name: String(record.first_name ?? record.firstName ?? '').trim(),
    last_name: String(record.last_name ?? record.lastName ?? '').trim(),
    email: String(record.email ?? '').trim(),
    mobile:
      record.mobile !== undefined && record.mobile !== null ? String(record.mobile).trim() : '',
  };
}

export async function fetchUserDetailsFromServer(): Promise<{
  user: ApiUserDetails;
  message: string;
}> {
  const { res, rawText, parsed, json } = await parseJsonResponse(
    await fetch(USER_DETAILS_API_URL, {
      method: 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
      },
    }),
  );

  if (!res.ok || json?.success === false || json?.status === false) {
    const message = extractApiError(
      json,
      rawText,
      res.status === 401 || res.status === 403
        ? 'Session expired. Please log in again.'
        : `Failed to fetch user details (${res.status || 'Error'}).`,
    );
    if (res.status === 401 || res.status === 403) {
      throw new UserAuthError('Session expired. Please log in again.');
    }
    throw new Error(message);
  }

  return {
    user: extractUserRecord(parsed),
    message:
      typeof json?.message === 'string' && json.message.trim()
        ? json.message
        : 'User Details Found Successfully',
  };
}

export async function updateUserDetailsOnServer(
  payload: ApiUserDetails,
): Promise<{ user: ApiUserDetails; message: string }> {
  const { res, rawText, json } = await parseJsonResponse(
    await fetch(USER_DETAILS_UPDATE_API_URL, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...CSRF_HEADERS,
      },
      body: JSON.stringify({
        first_name: payload.first_name.trim(),
        last_name: payload.last_name.trim(),
        email: payload.email.trim(),
        mobile: payload.mobile.trim(),
      }),
    }),
  );

  if (!res.ok || json?.success === false || json?.status === false) {
    const message = extractApiError(
      json,
      rawText,
      res.status === 401 || res.status === 403
        ? 'Session expired. Please log in again.'
        : `Failed to update user details (${res.status || 'Error'}).`,
    );
    if (res.status === 401 || res.status === 403) {
      throw new UserAuthError('Session expired. Please log in again.');
    }
    throw new Error(message);
  }

  return {
    user: {
      first_name: payload.first_name.trim(),
      last_name: payload.last_name.trim(),
      email: payload.email.trim(),
      mobile: payload.mobile.trim(),
    },
    message:
      typeof json?.message === 'string' && json.message.trim()
        ? json.message
        : 'Profile updated successfully.',
  };
}
