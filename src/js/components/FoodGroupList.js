
import { escapeHtml } from "../utils/escapeHtml.js";

// Хүнсний бүлэг болон хүнсний нэрсийг дүрслэх
function renderFoodGroup(group) {
  return `
    <li>

      <a href="#" class="toggle-sublist">
        ${escapeHtml(group.groupName)}
      </a>

      <ul class="sublist is-hidden">

        ${group.items
          .map(
            (item) => `
              <li>
                <label class="search-food-option">

                  <input
                    type="checkbox"
                    name="foodcode"
                    value="${escapeHtml(item.food_code)}"
                  >

                  <span>
                    ${escapeHtml(item.food_name)}
                  </span>

                </label>
              </li>
            `
          )
          .join("")}

      </ul>

    </li>
  `;
}

// Хүнсний бүлгээр хайх цэс
export function renderFoodGroupList(foodGroups) {
  return `

    <aside class="box menu">

      <p class="label">
        <i class="fas fa-search"></i>
        Search by food groups:
      </p>

      <ul class="menu-list">
        ${foodGroups.map(renderFoodGroup).join("")}
      </ul>

    </aside>

  `;
}
