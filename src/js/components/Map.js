import { loadMapSvg, getFoodsByProvince } from "../services/mapService.js";
import { openModal, renderModalFoodList } from "./infoModal.js";
import { t } from "../i18n/i18n.js";

export function renderMap() {
  return `<div class="map-wrap"><div id="svg-container"></div></div>`;
}

// Газрын зураг дээрх нэр, modal-ийн гарчгийг хэлээр хөрвүүлнэ.
const provinceNameMap = {
  "Dornod": {
    "en": "Dornod",
    "mn": "Дорнод"
  },
  "Bayan-Ulgii": {
    "en": "Bayan-Ulgii",
    "mn": "Баян-Өлгий"
  },
  "Khovd": {
    "en": "Khovd",
    "mn": "Ховд"
  },
  "Sukhbaatar": {
    "en": "Sukhbaatar",
    "mn": "Сүхбаатар"
  },
  "Dornogovi": {
    "en": "Dornogovi",
    "mn": "Дорноговь"
  },
  "Govi-Altai": {
    "en": "Govi-Altai",
    "mn": "Говь-Алтай"
  },
  "Bayankhongor": {
    "en": "Bayankhongor",
    "mn": "Баянхонгор"
  },
  "Umnugovi": {
    "en": "Umnugovi",
    "mn": "Өмнөговь"
  },
  "Khuvsgul": {
    "en": "Khuvsgul",
    "mn": "Хөвсгөл"
  },
  "Bulgan": {
    "en": "Bulgan",
    "mn": "Булган"
  },
  "Uvs": {
    "en": "Uvs",
    "mn": "Увс"
  },
  "Selenge": {
    "en": "Selenge",
    "mn": "Сэлэнгэ"
  },
  "Zavkhan": {
    "en": "Zavkhan",
    "mn": "Завхан"
  },
  "Khentii": {
    "en": "Khentii",
    "mn": "Хэнтий"
  },
  "Darkhan-Uul": {
    "en": "Darkhan-Uul",
    "mn": "Дархан-Уул"
  },
  "Tuv": {
    "en": "Tuv",
    "mn": "Төв"
  },
  "Arkhangai": {
    "en": "Arkhangai",
    "mn": "Архангай"
  },
  "Orkhon": {
    "en": "Orkhon",
    "mn": "Орхон"
  },
  "Dundgovi": {
    "en": "Dundgovi",
    "mn": "Дундговь"
  },
  "Uvurkhangai": {
    "en": "Uvurkhangai",
    "mn": "Өвөрхангай"
  },
  "Govi-Sumber": {
    "en": "Govi-Sumber",
    "mn": "Говьсүмбэр"
  },
  "Ulaanbaatar": {
    "en": "Ulaanbaatar",
    "mn": "Улаанбаатар"
  }
};
const provinceTitleMap = {
  Ulaanbaatar: { en: "Ulaanbaatar city", mn: "Улаанбаатар хот" },
};

export function updateMapLabels(svgContainer, lang = "en") {
  svgContainer.querySelectorAll("svg text").forEach((text) => {
    const enName = text.dataset.enName || text.textContent.trim();
    text.dataset.enName = enName;
    const names = provinceNameMap[enName];
    if (names) text.textContent = names[lang] || names.en;
  });
}

export async function bindMapEvents(nutritionData, lang = "en") {
  const svgContainer = document.getElementById("svg-container");
  if (!svgContainer) return;
  const svgData = await loadMapSvg();
  if (!svgContainer.isConnected) return;
  svgContainer.innerHTML = svgData;
  updateMapLabels(svgContainer, lang);

  function showProvince(provinceNameEn) {
    if (!provinceNameEn) return;
    const provinceDisplayName = provinceTitleMap[provinceNameEn]?.[lang] ||
      `${provinceNameMap[provinceNameEn]?.[lang] || provinceNameEn} ${t("modal.province")}`;
    const matchedFoods = getFoodsByProvince(nutritionData, provinceNameEn);
    const foods = matchedFoods.map((item) => ({
      food_code: item.food_code,
      food_name: typeof item.food_name === "object"
        ? item.food_name?.[lang] || item.food_name?.en : item.food_name,
    }));
    openModal({
      title: provinceDisplayName,
      content: foods.length ? renderModalFoodList(foods)
        : `<p class="has-text-grey">${t("notification.noFoodData")}</p>`,
    });
  }

  const provincePaths = svgContainer.querySelectorAll("svg path[name]");
  const provinceById = new Map();
  provincePaths.forEach((path) => {
    const name = path.getAttribute("name")?.trim();
    provinceById.set(path.id, name);
    path.setAttribute("tabindex", "0");
    path.setAttribute("role", "button");
    path.setAttribute("aria-label", provinceNameMap[name]?.[lang] || name);
    path.addEventListener("click", () => showProvince(name));
    path.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showProvince(name);
      }
    });
  });

  // Тэмдэглэгээний дээр дарсан ч тухайн аймгийн мэдээллийг нээнэ.
  svgContainer.querySelectorAll("#label_points use").forEach((pin) => {
    const name = provinceById.get(pin.id.split("-")[0]);
    if (name) pin.addEventListener("click", () => showProvince(name));
  });
}
