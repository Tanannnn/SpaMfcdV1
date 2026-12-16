import { t } from "../i18n/i18n.js";
import { escapeHtml } from "../fn/format.js";

const partners = [
  ["afaci", "AFACI", "https://rda.go.kr/afaci/site/project/view?pageId=02020401&pageName=APPT#submenu02020401"],
  ["muls", "MULS", "https://muls.edu.mn"],
  ["rda", "RDA", "https://www.rda.go.kr/foreign/ten2/"],
  ["mfali", "MOFA", "https://www.mofa.gov.mn"],
];

export function mountFooter(root) {
  if (!root) return;
  const label = key => escapeHtml(t(`footer.${key}`));
  const icon = name => `<i class="fas fa-${name} fa-fw" aria-hidden="true"></i>`;
  const column = (key, items) => `
    <div class="column is-12-mobile is-6-tablet is-4-desktop">
      <div class="content">
        <h3 class="title is-5">${label(key)}</h3>
        <ul>${items.map(item => `<li>${item}</li>`).join("")}</ul>
      </div>
    </div>`;
  root.innerHTML = `
    <footer class="footer app-footer">
      <div class="container">
        <div class="columns is-multiline is-centered">
          ${column("teamMembers", partners.map(([key, alt, url]) =>
            `<img src="./img/icon/${key}.png" alt="${alt}"><a class="custom-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${label(key)}</a>`))}
          ${column("coreMembers", [
            ["user-tie", "projectInvestigators"], ["flask", "researchers"],
            ["users", "others"], ["laptop-code", "softwareDeveloper"],
          ].map(([name, key]) => `${icon(name)} ${label(key)}`))}
          ${column("contactInformation", [
            `${icon("university")} ${label("university")}`,
            `${icon("map-marker-alt")} ${label("address")}`,
            `${icon("phone")} ${label("phone")}: <a class="custom-link" href="tel:+97689075531">(+976)-89075531</a>`,
            `${icon("envelope")} ${label("email")}: <a class="custom-link" href="mailto:orgild@muls.edu.mn">orgild@muls.edu.mn</a>`,
          ])}
        </div>
      </div>
    </footer>
  `;
}
