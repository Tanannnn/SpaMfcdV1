import { renderNotification } from "../layouts/notificationLayout.js";
import { renderNutritionTables } from "../components/nutritionTables.js";
import { nutritionGroups } from "../components/searchSettingsSidebar.js";
import { getLocalizedValue, t } from "../i18n/i18n.js";

let nutritionData = [];
export function initNutritionData(data) {
  nutritionData = data;
}
const DEFAULT_TYPES = nutritionGroups.flatMap(group => group.items)
  .filter(item => item.checked).map(item => item.value);
const DEFAULT_ITEM_COUNT = 3;

export function buildFoodGroups(data) {
  const grouped = new Map();
  for (const item of data) {
    const groupKey = item.food_group?.en || (typeof item.food_group === "string" ? item.food_group : "Other");
    if (!grouped.has(groupKey)) {
      grouped.set(groupKey, { groupName: item.food_group || "Other", items: new Map() });
    }
    grouped.get(groupKey).items.set(item.food_code, {
      food_code: item.food_code, food_name: item.food_name,
    });
  }
  return Array.from(grouped.values()).map(group => ({
    groupName: group.groupName,
    items: Array.from(group.items.values()).sort((a, b) =>
      String(getLocalizedValue(a.food_name)).localeCompare(String(getLocalizedValue(b.food_name)))
    ),
  }));
}

export function bindSearchEvents() {
  const searchRoot = document.querySelector("#app .app-shell");
  const searchBtn = document.getElementById("searchBtn");
  const searchTxt = document.getElementById("searchTxt");

  if (!searchRoot) return;

  searchBtn?.addEventListener("click", handleTextSearch);

  searchTxt?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleTextSearch();
    }
  });

  searchRoot.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.matches('input[name="foodcode"]')) {
      handleFoodCodeSearch();
      return;
    }

    if (target.matches('input[name="nutrition"]')) {
      rerenderCurrentSelection();
    }
  });


}

function handleTextSearch() {
  clearCheckedFoodCodes();

  const keyword = getSearchKeyword();

  if (!keyword) {
    setResultHtml(renderNotification(t("notification.enterFoodName")));
    return;
  }

  renderCurrentResults();
}

function handleFoodCodeSearch() {
  const searchTxt = document.getElementById("searchTxt");
  if (searchTxt) {
    searchTxt.value = "";
  }

  // Сүүлийн хүнсийг цуцлахад эхний 3 хүнсийг одоогийн сонгосон төрлөөр харуулна.
  renderCurrentResults();
}

function rerenderCurrentSelection() {
  renderCurrentResults();
}

function renderCurrentResults() {
  const matched = getMatchedItems();
  const selectedTypes = getSelectedNutritionTypes();
  setResultHtml(renderNutritionTables(matched, selectedTypes));
}

function getMatchedItems() {
  const selectedCodes = getSelectedFoodCodes();
  const keyword = getSearchKeyword();

  if (selectedCodes.length) {
    return nutritionData.filter((item) =>
      selectedCodes.includes(item.food_code)
    );
  }

  if (keyword) {
    if (keyword.length < 2) return [];
    return nutritionData.filter(item => {
      const foodName = String(getLocalizedValue(item.food_name)).toLowerCase();
      return foodName.split(/\s+/).some(word => word.startsWith(keyword));
    });
  }

  return nutritionData.slice(0, DEFAULT_ITEM_COUNT);
}

function getSearchKeyword() {
  return document.getElementById("searchTxt")?.value.trim().toLowerCase() || "";
}

function getSelectedFoodCodes() {
  return Array.from(
    document.querySelectorAll('input[name="foodcode"]:checked')
  ).map((checkbox) => checkbox.value);
}

function getSelectedNutritionTypes() {
  return Array.from(
    document.querySelectorAll('input[name="nutrition"]:checked')
  ).map((checkbox) => checkbox.value);
}

function clearCheckedFoodCodes() {
  document
    .querySelectorAll('input[name="foodcode"]:checked')
    .forEach((checkbox) => {
      checkbox.checked = false;
    });
}

function setResultHtml(html) {
  const resultTbl = document.getElementById("resultTbl");
  if (resultTbl) {
    resultTbl.innerHTML = html;
  }
}

export function renderDefaultTables(data) {
  const defaultItems = data.slice(0, DEFAULT_ITEM_COUNT);
  return renderNutritionTables(defaultItems, DEFAULT_TYPES);
}

// Overview modal-аас сонгосон хүнсийг үндсэн Search хуудсанд харуулах.
export function applyPendingSelectedFoodsFromOverview() {
  const raw = sessionStorage.getItem("pendingSelectedFoods");
  if (!raw) return;
  sessionStorage.removeItem("pendingSelectedFoods");
  let foods;
  try { foods = JSON.parse(raw); } catch { return; }
  if (!Array.isArray(foods) || !foods.length) return;
  const codes = new Set(foods.map(food => String(food.food_code ?? food.foodCode ?? "")));
  let matched = false;
  document.querySelectorAll('input[name="foodcode"]').forEach((checkbox) => {
    checkbox.checked = codes.has(checkbox.value);
    if (checkbox.checked) {
      matched = true;
      const sublist = checkbox.closest(".app-sublist");
      sublist?.classList.remove("is-hidden");
      sublist?.previousElementSibling?.setAttribute("aria-expanded", "true");
    }
  });
  if (matched) {
    handleFoodCodeSearch();
    document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
  }
}
