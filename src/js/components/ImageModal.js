import { getImagesByFoodCode } from "../services/imageService.js";

let slideshowImages = [];
let currentIndex = 0;
let imageModalEventsBound = false;
let zoomLevel = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let previousFocus = null;

export function renderImageModal() {
  return `
    <div id="imageModal" class="modal" role="dialog" aria-modal="true" aria-labelledby="modalImgTitle">
      <div class="modal-background" id="modalBg"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title has-text-centered" id="modalImgTitle"></p>
          <button class="button is-small mr-2" id="fullscreenBtn" type="button" aria-label="Fullscreen" title="Fullscreen">⛶</button>
          <button class="delete" aria-label="Close" id="closeImgModalBtn" type="button"></button>
        </header>
        <section class="modal-card-body has-text-centered">
          <div class="image-viewport">
            <img id="slideshowImage" class="modal-slideshow-image zoomable-image" draggable="false" alt="" />
          </div>
          <div class="buttons is-centered mt-3">
            <button class="button is-small is-primary" id="prevImageBtn" type="button" aria-label="Previous image">←</button>
            <button class="button is-small is-primary" id="nextImageBtn" type="button" aria-label="Next image">→</button>
          </div>
        </section>
      </div>
    </div>
  `;
}

function modalIsOpen() {
  return document.getElementById("imageModal")?.classList.contains("is-active");
}

export function bindImageModalEvents() {
  // SPA-д дахин ороход document-ийн event давхар холбогдохгүй.
  if (imageModalEventsBound) return;
  imageModalEventsBound = true;

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const openBtn = target.closest(".open-image-btn");
    if (openBtn) {
      showImages(openBtn.dataset.foodcode, openBtn.dataset.foodname);
      return;
    }
    if (!modalIsOpen()) return;
    if (target.closest("#closeImgModalBtn, #modalBg")) closeImgModal();
    else if (target.closest("#prevImageBtn")) prevImage();
    else if (target.closest("#nextImageBtn")) nextImage();
    else if (target.closest("#fullscreenBtn")) toggleFullscreen();
  });

  // Зургийг томруулсан үед хулганаар чирж шилжүүлнэ.
  document.addEventListener("mousedown", (event) => {
    const imageEl = event.target.closest?.("#slideshowImage");
    if (!imageEl || !modalIsOpen() || zoomLevel <= 1 || event.button !== 0 || document.fullscreenElement) return;
    event.preventDefault();
    isDragging = true;
    startX = event.clientX - translateX;
    startY = event.clientY - translateY;
    imageEl.style.cursor = "grabbing";
    imageEl.style.transition = "none";
  });

  document.addEventListener("mousemove", (event) => {
    if (!isDragging) return;
    const imageEl = document.getElementById("slideshowImage");
    if (!imageEl || !modalIsOpen()) { isDragging = false; return; }
    event.preventDefault();
    translateX = event.clientX - startX;
    translateY = event.clientY - startY;
    applyImageTransform(imageEl);
  });

  function stopDragging() {
    isDragging = false;
    const imageEl = document.getElementById("slideshowImage");
    if (imageEl) {
      imageEl.style.cursor = zoomLevel > 1 ? "grab" : "zoom-in";
      imageEl.style.transition = "";
    }
  }
  document.addEventListener("mouseup", stopDragging);
  document.addEventListener("mouseleave", stopDragging);
  window.addEventListener("blur", stopDragging);

  document.addEventListener("keydown", (event) => {
    if (!modalIsOpen()) return;
    if (event.key === "Escape") {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(error => console.error("Fullscreen error:", error));
      } else closeImgModal();
    } else if (event.key === "ArrowLeft") prevImage();
    else if (event.key === "ArrowRight") nextImage();
  });

  // Mouse wheel ашиглан 1x-4x хүртэл zoom in/out хийнэ.
  document.addEventListener("wheel", (event) => {
    const imageEl = event.target.closest?.("#slideshowImage");
    if (!imageEl || !modalIsOpen() || document.fullscreenElement) return;
    event.preventDefault();
    zoomLevel += event.deltaY < 0 ? 0.15 : -0.15;
    zoomLevel = Math.min(Math.max(zoomLevel, 1), 4);
    if (zoomLevel === 1) { translateX = 0; translateY = 0; }
    applyImageTransform(imageEl);
    imageEl.style.cursor = zoomLevel > 1 ? "grab" : "zoom-in";
  }, { passive: false });

  document.addEventListener("fullscreenchange", () => {
    const imageEl = document.getElementById("slideshowImage");
    if (imageEl) resetImageZoom(imageEl);
  });
  window.addEventListener("hashchange", () => {
    if (modalIsOpen()) closeImgModal();
    isDragging = false;
    previousFocus = null;
  });
}

function showImages(foodCode, foodName) {
  slideshowImages = getImagesByFoodCode(foodCode);
  if (!slideshowImages.length) {
    alert("No images found for " + foodName);
    return;
  }
  currentIndex = 0;
  const imageEl = document.getElementById("slideshowImage");
  const titleEl = document.getElementById("modalImgTitle");
  const modalEl = document.getElementById("imageModal");
  if (!imageEl || !titleEl || !modalEl) return;
  previousFocus = document.activeElement;
  imageEl.src = slideshowImages[currentIndex];
  resetImageZoom(imageEl);
  imageEl.alt = foodName;
  titleEl.textContent = foodName;
  modalEl.classList.add("is-active");
  document.getElementById("closeImgModalBtn")?.focus();
}

function nextImage() {
  if (!slideshowImages.length) return;
  currentIndex = (currentIndex + 1) % slideshowImages.length;
  updateImage();
}

function prevImage() {
  if (!slideshowImages.length) return;
  currentIndex = (currentIndex - 1 + slideshowImages.length) % slideshowImages.length;
  updateImage();
}

function updateImage() {
  const imageEl = document.getElementById("slideshowImage");
  if (!imageEl) return;
  imageEl.src = slideshowImages[currentIndex];
  resetImageZoom(imageEl);
}

function closeImgModal() {
  const modalEl = document.getElementById("imageModal");
  const imageEl = document.getElementById("slideshowImage");
  if (document.fullscreenElement === imageEl && imageEl) {
    document.exitFullscreen().catch(error => console.error("Fullscreen error:", error));
  }
  modalEl?.classList.remove("is-active");
  if (imageEl) resetImageZoom(imageEl);
  if (previousFocus?.isConnected) previousFocus.focus();
  previousFocus = null;
}

function applyImageTransform(imageEl) {
  imageEl.style.transform = `translate(${translateX}px, ${translateY}px) scale(${zoomLevel})`;
}

// Зураг солих, modal хаах үед zoom болон шилжилтийг анхны төлөвт оруулна.
function resetImageZoom(imageEl) {
  zoomLevel = 1;
  translateX = 0;
  translateY = 0;
  isDragging = false;
  applyImageTransform(imageEl);
  imageEl.style.cursor = "zoom-in";
  imageEl.style.transition = "";
}

async function toggleFullscreen() {
  const imageEl = document.getElementById("slideshowImage");
  if (!imageEl) return;
  try {
    if (!document.fullscreenElement) {
      resetImageZoom(imageEl);
      await imageEl.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
}
