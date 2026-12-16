import { getTxt } from "../services/txtService.js";
import { escapeHtml } from "../fn/format.js";

export function renderOverviewText(lang = "en") {
  return `<div class="app-overview-text"><p class="app-txt">${escapeHtml(getTxt(lang, "overviewText"))}</p></div>`;
}
