let imageMap = {};
let loadingPromise = null;
let loaded = false;

// ./data/images.json файлаас бүх зурагны замыг авна.
export async function loadImages() {
  if (loaded) return;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      const response = await fetch("./data/images.json");
      if (!response.ok) throw new Error("Failed to load images.json");
      const data = await response.json();
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("Invalid images.json");
      }
      imageMap = data;
      loaded = true;
    })().finally(() => { loadingPromise = null; });
  }
  return loadingPromise;
}

// 01_0001 -> ["img/foods/01_0001_001.jpg", ...]
export function getImagesByFoodCode(foodCode) {
  return Object.hasOwn(imageMap, foodCode) && Array.isArray(imageMap[foodCode])
    ? imageMap[foodCode] : [];
}
