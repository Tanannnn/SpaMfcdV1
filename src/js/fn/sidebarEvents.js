let cleanupSidebar = () => {};

export function bindSidebar() {
  cleanupSidebar();
  const openSidebarBtn = document.getElementById("openSidebar");
  const closeSidebarBtn = document.getElementById("closeSidebar");
  const sidebar = document.getElementById("docsSidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (!sidebar || !overlay) return;
  const controller = new AbortController();
  const options = { signal: controller.signal };

  function openSidebar() {
    if (window.innerWidth > 768) return;
    sidebar.classList.add("is-open");
    overlay.classList.add("is-active");
    openSidebarBtn?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeSidebar() {
    sidebar.classList.remove("is-open");
    overlay.classList.remove("is-active");
    openSidebarBtn?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  openSidebarBtn?.addEventListener("click", openSidebar, options);
  closeSidebarBtn?.addEventListener("click", closeSidebar, options);
  overlay.addEventListener("click", closeSidebar, options);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSidebar();
  }, options);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeSidebar();
  }, options);
  window.addEventListener("hashchange", () => cleanupSidebar(), options);
  cleanupSidebar = () => { closeSidebar(); controller.abort(); };
}

export function bindMenuListToggle() {
  document.querySelectorAll(".app-toggle-sublist").forEach(toggle => {
    toggle.addEventListener("click", event => {
      event.preventDefault();
      const li = toggle.closest("li");
      const sublist = li?.querySelector(".app-sublist");
      if (!sublist) return;
      const hidden = sublist.classList.toggle("is-hidden");
      li.classList.toggle("is-active", !hidden);
      toggle.setAttribute("aria-expanded", String(!hidden));
    });
  });
}
