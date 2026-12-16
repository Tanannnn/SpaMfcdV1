import { renderNotification } from "../layouts/notificationLayout.js";
import { t } from "../i18n/i18n.js";

export function renderCalculationInfo() {
  return `<div class="calculation-info">
    ${renderNotification(t("calculation.selectedAmount"), "info")}
    ${renderNotification(t("calculation.dailyRequirement"), "warning")}
  </div>`;
}
