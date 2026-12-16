import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/format.js";

export function renderPdfModal() {
  return `
    <div class="modal" id="pdfModal" role="dialog" aria-modal="true" aria-label="${escapeHtml(t("books.viewer"))}">
      <div class="modal-background" data-close-pdf></div>
      <div class="modal-content book-pdf-modal-content">
        <p id="pdfStatus" class="notification is-light" role="status" hidden></p>
        <iframe id="pdfFrame" class="book-pdf-frame" src="about:blank" title="${escapeHtml(t("books.viewer"))}" hidden></iframe>
      </div>
      <button type="button" class="modal-close is-large" aria-label="${escapeHtml(t("modal.close"))}" data-close-pdf></button>
    </div>
  `;
}

let requestId = 0;
let previousFocus = null;

export function bindPdfModalEvents(root = document) {
  const modal = root.querySelector("#pdfModal");
  if (!modal) return;
  root.querySelectorAll(".book-view-btn").forEach(button => {
    button.addEventListener("click", () => openPdfModal(button.dataset.pdf, button));
  });
  modal.querySelectorAll("[data-close-pdf]").forEach(button => {
    button.addEventListener("click", closePdfModal);
  });
  modal.addEventListener("keydown", event => {
    if (event.key === "Escape") closePdfModal();
  });
}

export async function openPdfModal(url, trigger = null) {
  const modal = document.getElementById("pdfModal");
  const frame = document.getElementById("pdfFrame");
  const status = document.getElementById("pdfStatus");
  if (!modal || !frame || !status || !url) return;
  // Зөвхөн төслийн pdf хавтас дахь файлыг ачаална.
  if (!/^\.\/pdf\/[\w.-]+\.pdf$/i.test(url)) return;
  const id = ++requestId;
  previousFocus = trigger;
  modal.classList.add("is-active");
  frame.src = "about:blank";
  frame.hidden = true;
  status.hidden = false;
  status.textContent = t("books.checking");
  modal.querySelector(".modal-close")?.focus();

  // Эх ZIP-д PDF байхгүй тул хоосон iframe-ийн оронд мэдэгдэл харуулна.
  try {
    const response = await fetch(url, { method: "HEAD" });
    if (id !== requestId || !modal.isConnected) return;
    const type = response.headers.get("content-type") || "";
    if (!response.ok || !type.toLowerCase().includes("application/pdf")) {
      status.textContent = t("books.unavailable");
      return;
    }
    status.hidden = true;
    frame.hidden = false;
    frame.src = `${url}#toolbar=0&navpanes=0&scrollbar=1`;
  } catch {
    if (id === requestId && modal.isConnected) status.textContent = t("books.unavailable");
  }
}

export function closePdfModal() {
  ++requestId;
  const modal = document.getElementById("pdfModal");
  const frame = document.getElementById("pdfFrame");
  if (!modal || !frame) return;
  modal.classList.remove("is-active");
  frame.src = "about:blank";
  frame.hidden = true;
  previousFocus?.focus();
  previousFocus = null;
}
