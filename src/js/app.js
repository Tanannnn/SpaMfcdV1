import { getCurrentLanguage } from "./i18n/i18n.js";
document.documentElement.lang = getCurrentLanguage();
import { renderNavbar, initNavbar } from "./components/Navbar.js";
import { initRouter } from "./router.js";
import { routes } from "./routes.js";

const navbarRoot = document.getElementById("navbar");

if (navbarRoot) {
  navbarRoot.innerHTML = renderNavbar();
  initNavbar();
}

initRouter(routes);
