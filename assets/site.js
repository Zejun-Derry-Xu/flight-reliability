/* Progressive enhancements for the Project 4 story site.
   Every page works without this script; it only adds reading aids:
   reading progress bar, page table of contents with scroll spy, figure
   full-screen / open-in-new-tab buttons, a lightbox for static figures,
   scroll reveal, and a back-to-top button. No external libraries. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var main = document.querySelector("main.page");
  if (!main) return;

  /* Reading progress: share of the page already scrolled past. */
  function setupProgress() {
    var bar = document.querySelector(".reading-progress");
    if (!bar) return;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + "%";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* Table of contents from the page's <section id> + <h2>, with the visible section highlighted. */
  function setupToc() {
    var sections = Array.prototype.filter.call(main.querySelectorAll("section[id]"), function (s) {
      return s.querySelector("h2");
    });
    if (sections.length < 3) return;
    var toc = document.createElement("nav");
    toc.className = "page-toc";
    toc.setAttribute("aria-label", "On this page");
    var title = document.createElement("p");
    title.textContent = "On this page";
    var list = document.createElement("ol");
    var links = {};
    sections.forEach(function (section) {
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = section.querySelector("h2").textContent;
      links[section.id] = link;
      item.appendChild(link);
      list.appendChild(item);
    });
    toc.appendChild(title);
    toc.appendChild(list);
    document.body.appendChild(toc);

    if (!("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) { links[id].classList.remove("is-active"); });
        links[entry.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* Buttons on each figure: full screen for interactive figures, open the figure on its own. */
  function setupFigureTools() {
    main.querySelectorAll("figure.figure .figure-frame").forEach(function (frame) {
      var iframe = frame.querySelector("iframe");
      var img = frame.querySelector("img");
      var target = iframe ? iframe.getAttribute("src") : img ? img.getAttribute("src") : null;
      if (!target) return;
      var tools = document.createElement("div");
      tools.className = "figure-tools";
      if (iframe && frame.requestFullscreen) {
        var full = document.createElement("button");
        full.type = "button";
        full.textContent = "Full screen";
        full.addEventListener("click", function () {
          if (document.fullscreenElement) document.exitFullscreen();
          else frame.requestFullscreen();
        });
        tools.appendChild(full);
      }
      var open = document.createElement("a");
      open.href = target;
      open.target = "_blank";
      open.rel = "noopener";
      open.textContent = "Open";
      tools.appendChild(open);
      frame.appendChild(tools);
    });
  }

  /* Click a static figure to view it enlarged; click or press Escape to close. */
  function setupLightbox() {
    main.querySelectorAll("figure.figure img").forEach(function (img) {
      img.addEventListener("click", function () {
        var box = document.createElement("div");
        box.className = "lightbox";
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-label", img.alt || "Enlarged figure");
        var copy = document.createElement("img");
        copy.src = img.src;
        copy.alt = img.alt;
        box.appendChild(copy);
        function close() {
          box.remove();
          document.removeEventListener("keydown", onKey);
        }
        function onKey(event) { if (event.key === "Escape") close(); }
        box.addEventListener("click", close);
        document.addEventListener("keydown", onKey);
        document.body.appendChild(box);
      });
    });
  }

  /* Fade sections and figures in as they enter the viewport. */
  function setupReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js-reveal");
    var items = main.querySelectorAll("section, figure.figure, .chapter-card");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (item) {
      item.classList.add("reveal");
      observer.observe(item);
    });
  }

  /* Back-to-top button that appears after the first screen. */
  function setupBackToTop() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top";
    button.setAttribute("aria-label", "Back to top");
    button.textContent = "↑";
    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    document.body.appendChild(button);
    window.addEventListener("scroll", function () {
      button.classList.toggle("is-visible", window.scrollY > window.innerHeight);
    }, { passive: true });
  }

  setupProgress();
  setupToc();
  setupFigureTools();
  setupLightbox();
  setupReveal();
  setupBackToTop();
})();
