
import { escapeHtml } from "../utils/escapeHtml.js";

const nutritionOptions = [
  {
    value: "proximates",
    label: "Proximates",
    checked: true
  },
  {
    value: "minerals",
    label: "Minerals",
    checked: true
  },
  {
    value: "vitamins",
    label: "Vitamins",
    checked: true
  },
  {
    value: "collection_information",
    label: "Collection information",
    checked: false
  },
  {
    value: "edible_inedible_part",
    label: "Edible inedible part",
    checked: false
  },
  {
    value: "pretreatment_conditions",
    label: "Pretreatment conditions",
    checked: false
  },
  {
    value: "description",
    label: "Description",
    checked: false
  },
  {
    value: "images",
    label: "Images",
    checked: false
  }
];

function renderNutritionOption(option) {
  return `
    <label class="nutrition-option">

      <input
        type="checkbox"
        name="nutrition"
        value="${escapeHtml(option.value)}"
        ${option.checked ? "checked" : ""}
      >

      <span>${escapeHtml(option.label)}</span>

    </label>
  `;
}

export function renderSearchControls() {
  const mainOptions = nutritionOptions.slice(0, 3);
  const sampleOptions = nutritionOptions.slice(3);

  return `
    <div class="container box search-filters">

      <h3 class="sidebar-section-title">
        <i class="fas fa-search"></i>
        Search by food name:
      </h3>

      <div class="field">
        <div class="control has-icons-left">
          <input
            id="searchTxt"
            class="input"
            type="text"
            placeholder="Food Name"
          >

          <span class="icon is-small is-left">
            <i class="fas fa-bowl-food"></i>
          </span>
        </div>
      </div>

      <button
        id="searchBtn"
        class="button is-primary is-fullwidth"
        type="button"
      >
        Search
      </button>

      <h3 class="sidebar-section-title settings-title">
        <i class="fas fa-tools"></i>
        Search settings:
      </h3>

      <div class="nutrition-menu">

        <p class="nutrition-menu-title">
          Nutritions
        </p>

        <div class="nutrition-submenu">
          ${mainOptions.map(renderNutritionOption).join("")}
        </div>

        <details class="sample-menu">

          <summary>
            Sample informations
          </summary>

          <div class="nutrition-submenu">
            ${sampleOptions.map(renderNutritionOption).join("")}
          </div>

        </details>

      </div>

    </div>
  `;
}
