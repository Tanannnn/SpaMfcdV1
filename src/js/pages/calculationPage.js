import { getNutritions } from "../services/nutritionService.js";
import { buildFoodGroups } from "../fn/foodSearchEvents.js";
import { renderSidebarPageLayout } from "../layouts/sidebarPageLayout.js";
import { bindSidebar, bindMenuListToggle } from "../fn/sidebarEvents.js";
import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { renderFoodGroupList } from "../components/searchFoodGroupListSidebar.js";
import { renderCalculationTable, refreshCalculationTable, preloadNutrientRequirements } from "../components/calculationTable.js";
import { t } from "../i18n/i18n.js";

let requestId=0;
export async function renderCalculationPage() {
  const app=document.getElementById("app");
  if (!app) return;
  const request=++requestId;
  const isCurrent=()=>request===requestId && window.location.hash==="#/calculation";
  app.innerHTML=renderPageLayout({content:renderNotification(t("notification.loadingData"))});
  try {
    const [nutritionData]=await Promise.all([getNutritions(),preloadNutrientRequirements()]);
    if (!isCurrent()) return;
    const groupedFoods=buildFoodGroups(nutritionData);
    app.innerHTML=renderSidebarPageLayout({
      sidebarContent:renderFoodGroupList(groupedFoods),
      pageId:"calculation", pageTitle:t("calculation.title"),
      mainContent:`<div id="resultCalculatedTbl">${renderCalculationTable([])}</div>`,
    });
    bindSidebar();
    bindMenuListToggle();
    bindCalculationEvents(nutritionData);
  } catch(error) {
    if (!isCurrent()) return;
    app.innerHTML=renderPageLayout({content:renderNotification(t("notification.failedToLoadNutritionData"),"danger")});
    console.error("Failed to load nutrition data:",error);
  }
}
function bindCalculationEvents(nutritionData) {
  const calculationRoot=document.getElementById("calculation")?.closest(".app-shell");
  if (!calculationRoot) return;
  calculationRoot.addEventListener("change",async event=>{
    const target=event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('input[name="foodcode"]')) await refreshCalculationTable(nutritionData);
  });
}
