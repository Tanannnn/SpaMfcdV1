import { renderGridPageLayout } from "../layouts/gridPageLayout.js";
import { renderPageLayout } from "../layouts/pageLayout.js";
import { renderNotification } from "../layouts/notificationLayout.js";
import { renderBookCard } from "../components/bookCard.js";
import { renderPdfModal, bindPdfModalEvents } from "../components/pdfModal.js";
import { getBooks } from "../services/bookService.js";
import { t } from "../i18n/i18n.js";

export async function renderBooksPage() {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = renderPageLayout({content: renderNotification(t("books.loading"))});
  try {
    const books = getBooks();
    app.innerHTML = renderGridPageLayout({
      pageId: "books",
      pageTitle: t("books.title"),
      items: books,
      renderItem: renderBookCard,
      emptyContent: renderNotification(t("books.empty"), "warning"),
    }) + renderPdfModal();
    bindPdfModalEvents(app);
  } catch (error) {
    app.innerHTML = renderPageLayout({
      content: renderNotification(t("books.failed"), "danger"),
    });
    console.error("Failed to render books page:", error);
  }
}
