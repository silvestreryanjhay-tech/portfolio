/* Shows one page at a time based on the URL hash. Load after script.js */
(function () {
  const ids = ["home", "about", "services", "skills", "projects", "process", "contact"];
  const views = [...document.querySelectorAll("#home, .marquee-wrap, main > section")];
  views.forEach((v) => v.classList.add("view"));

  function show() {
    const hash = location.hash.slice(1);
    const page = ids.includes(hash) ? hash : "home";
    views.forEach((v) => {
      const own = v.classList.contains("marquee-wrap") ? "home" : v.id;
      v.classList.toggle("is-active", own === page);
    });
    document.querySelectorAll(".nav__links a").forEach((a) => {
      if (a.getAttribute("href") === "#" + page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    window.dispatchEvent(new Event("scroll")); // refresh the progress bar
  }

  window.addEventListener("hashchange", () => {
    document.body.classList.add("routed");
    show();
  });
  show();
})();
