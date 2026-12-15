import { escapeHtml } from "../fn/format.js";

export function renderNotification(message, type = "warning") {
  return `<div class="notification is-light is-${escapeHtml(type)}">${message}</div>`;
}
