import { apiRequest, ApiError, classifyStatus } from './apiClient';
import { apiMessage } from './apiMessage';

/** The look of the student's space — GET / PUT /me/hub-theme (features/hub/hubThemes.js). */
async function call(path, options) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) throw new ApiError(apiMessage('settings', data, status), classifyStatus(status), status);
  return data;
}

export function fetchHubTheme(token) {
  return call('/me/hub-theme', { headers: { Authorization: `Bearer ${token}` } });
}

export function saveHubTheme(token, theme) {
  return call('/me/hub-theme', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ theme }),
  });
}

/** The owner's table: which look works best (admin only). */
export function fetchHubThemeReport(token, days = 28) {
  return call(`/admin/analytics/hub-themes?days=${days}`, { headers: { Authorization: `Bearer ${token}` } });
}
