import { getNutritions } from "../services/nutritionService.js";
import { escapeHtml } from "../utils/escapeHtml.js";

// II.6.5: Service/data layer-аас өгөгдөл авч дэлгэцэд харуулах.
export async function renderSearchPage() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = `
    <div class="box">
      <h1 class="title is-4">Search</h1>
      <p>Loading data...</p>
    </div>
  `;
  const box = app.firstElementChild;

  try {
    const foods = await getNutritions();
    // Өгөгдөл ирэхээс өмнө өөр хуудас руу шилжсэн бол дахин зурахгүй.
    if (!box.isConnected) return;

    box.innerHTML = `
      <h1 class="title is-4">Search</h1>
      <p class="mb-4">Loaded foods: ${foods.length}</p>
      ${foods.map((food) => `
        <div>${escapeHtml(food.food_name)} (${escapeHtml(food.food_code)})</div>
      `).join("")}
    `;
  } catch (error) {
    if (box.isConnected) {
      box.innerHTML = `
        <h1 class="title is-4">Search</h1>
        <p class="has-text-danger">Failed to load nutrition data.</p>
      `;
    }
    console.error("Failed to load nutrition data:", error);
  }
}
