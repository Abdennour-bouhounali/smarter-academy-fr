import { apiRequest, ApiError, classifyStatus } from './apiClient';
import { apiMessage } from './apiMessage';

/** The five looks the student's space had until 2026-12-17 (STUDENT_HUB.md §2quater): only the record is still read. */
async function call(path, options) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) throw new ApiError(apiMessage('settings', data, status), classifyStatus(status), status);
  return data;
}

/** The owner's table: which look works best (admin only). */
export function fetchHubThemeReport(token, days = 28) {
  return call(`/admin/analytics/hub-themes?days=${days}`, { headers: { Authorization: `Bearer ${token}` } });
}
