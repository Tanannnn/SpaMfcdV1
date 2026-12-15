import { t } from "../i18n/i18n.js";

export function renderSearchFoodName() {
  return `
    <p class="menu-label app-menu-label"><i class="fa-solid fa-magnifying-glass"></i> ${t("sidebar.searchByFoodName")}:</p>
    <div class="field">
      <p class="control has-icons-left">
        <input class="input is-primary" type="text" placeholder="${t("sidebar.foodName")}" id="searchTxt" aria-label="${t("sidebar.foodName")}" />
        <span class="icon is-small is-left"><i class="fa-solid fa-bowl-rice"></i></span>
      </p>
    </div>
    <div class="field">
      <p class="control">
        <button class="button is-primary is-fullwidth" type="button" id="searchBtn">${t("sidebar.searchButton")}</button>
      </p>
    </div>`;
}
export const renderSearchFoodNameSidebar = renderSearchFoodName;
