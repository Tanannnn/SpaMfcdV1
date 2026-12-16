import { safeValue } from "../fn/format.js";
import { t, getLocalizedValue } from "../i18n/i18n.js";

export function renderBookCard(book) {
  return `
    <div class="card book-card">
      <figure class="image">
        <img src="${safeValue(book.cover)}" alt="${safeValue(book.alt)}" class="book-cover" loading="lazy" />
      </figure>
      <div class="card-content book-description">
        <p class="content">${safeValue(getLocalizedValue(book.description))}</p>
      </div>
      <footer class="card-footer book-footer">
        <button type="button" class="button is-primary book-view-btn" data-pdf="${safeValue(book.pdf)}">
          ${t("books.view")}
        </button>
      </footer>
    </div>
  `;
}
