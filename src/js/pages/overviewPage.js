import { renderSplitPageLayout } from "../layouts/splitPageLayout.js";
import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { renderMap, bindMapEvents } from "../components/map.js";
import { renderOverviewText } from "../components/overviewText.js";
import { renderInfoModal, bindModalEvents } from "../components/infoModal.js";
import { getNutritions } from "../services/nutritionService.js";
import { loadTxt } from "../services/txtService.js";
import { getCurrentLanguage, t } from "../i18n/i18n.js";

let requestId = 0;
export async function renderOverviewPage() {
  const app = document.getElementById("app");
  if (!app) return;
  const current = ++requestId;
  const isCurrent = () => current === requestId &&
    (!window.location.hash || window.location.hash === "#/overview");
  app.innerHTML = renderPageLayout({ content: renderNotification(t("notification.loadingData")) });
  try {
    const nutritionData = await getNutritions();
    await loadTxt();
    if (!isCurrent()) return;
    const lang = getCurrentLanguage() || "en";
    app.innerHTML = renderSplitPageLayout({
      pageId: "overview", pageTitle: t("overview.title"),
      leftContent: renderMap(), rightContent: renderOverviewText(lang),
      columnsClass: "columns is-variable is-2 overview-columns",
    }) + renderInfoModal();
    bindModalEvents();
    await bindMapEvents(nutritionData, lang);
  } catch (error) {
    if (!isCurrent()) return;
    app.innerHTML = renderPageLayout({ content: renderNotification(t("notification.failedToLoadNutritionData"), "danger") });
    console.error("Failed to render overview page:", error);
  }
}
