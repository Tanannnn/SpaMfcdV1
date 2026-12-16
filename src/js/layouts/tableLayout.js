import { safeValue } from "../fn/format.js";
import { renderNotification } from "./notificationLayout.js";

export function renderTable({
  title = "",
  columns = [],
  rows = [],
  footer = "",
  emptyMessage = "No data available.",
  wrapperClass = "table-container app-tbl",
  tableClass = "table is-striped is-bordered is-hoverable is-fullwidth",
  titleClass = "subtitle app-subtitle",
} = {}) {
  return `
    <div class="${safeValue(wrapperClass)}">
      ${title ? `<h2 class="${safeValue(titleClass)}">${safeValue(title)}</h2>` : ""}
      ${rows.length ? `
        <table class="${safeValue(tableClass)}">
          <thead><tr>${columns.map(col => `<th class="${safeValue(col.thClass || "")}">${safeValue(col.label)}</th>`).join("")}</tr></thead>
          <tbody>${rows.map(row => `<tr>${columns.map(col => {
            const value = typeof col.render === "function" ? col.render(row) : safeValue(row[col.key]);
            return `<td class="${safeValue(col.tdClass || "")}">${value}</td>`;
          }).join("")}</tr>`).join("")}</tbody>
          ${footer ? `<tfoot>${footer}</tfoot>` : ""}
        </table>` : renderNotification(safeValue(emptyMessage))}
    </div><br>`;
}
