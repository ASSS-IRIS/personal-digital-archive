
/* =========================================
   PERSONAL DIGITAL ARCHIVE
   EDITORIAL ARCHIVE 6.0
   Main Interaction Script
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================
     01. DOM ELEMENTS
  ======================================= */

  const filterButtons = document.querySelectorAll(".filter-btn");

  const archiveItems = document.querySelectorAll(
    ".archive-item[data-category]"
  );

  const archiveDisplay = document.querySelector("#archive-display");

  const selectionStatus = document.querySelector(
    "#archive-selection-status"
  );

  const siteHeader = document.querySelector(".site-header");

  const backToTop = document.querySelector("#back-to-top");

  const navLinks = document.querySelectorAll(".nav-link");

  const pageSections = document.querySelectorAll(
    ".page-section[id]"
  );


  /* =======================================
     02. ARCHIVE STATUS
  ======================================= */

  function updateStatus(message) {

    if (!selectionStatus) return;

    selectionStatus.textContent = message;

  }


  /* =======================================
     03. CLOSE ARCHIVE
  ======================================= */

  function closeArchive(item, returnFocus = false) {

    if (!item) return;

    const trigger = item.querySelector(
      ".archive-box-trigger"
    );

    item.classList.remove("is-open");

    if (trigger) {

      trigger.setAttribute("aria-expanded", "false");

      if (returnFocus) {
        trigger.focus();
      }

    }

    if (archiveDisplay) {

      const anotherOpen = archiveDisplay.querySelector(
        ".archive-item.is-open"
      );

      archiveDisplay.classList.toggle(
        "has-open",
        Boolean(anotherOpen)
      );

    }

  }


  /* =======================================
     04. CLOSE ALL ARCHIVES
  ======================================= */

  function closeAllArchives(returnFocus = false) {

    const openedItem = document.querySelector(
      ".archive-item.is-open"
    );

    archiveItems.forEach(item => {

      const trigger = item.querySelector(
        ".archive-box-trigger"
      );

      item.classList.remove("is-open");

      if (trigger) {
        trigger.setAttribute("aria-expanded", "false");
      }

    });

    if (archiveDisplay) {
      archiveDisplay.classList.remove("has-open");
    }

    if (returnFocus && openedItem) {

      const trigger = openedItem.querySelector(
        ".archive-box-trigger"
      );

      if (trigger) {
        trigger.focus();
      }

    }

  }


  /* =======================================
     05. OPEN / TOGGLE ARCHIVE
  ======================================= */

  function toggleArchive(item) {

    if (!item) return;

    const trigger = item.querySelector(
      ".archive-box-trigger"
    );

    if (!trigger) return;

    const isAlreadyOpen = item.classList.contains(
      "is-open"
    );

    /* Close current archive */

    if (isAlreadyOpen) {

      closeArchive(item);

      updateStatus("已关闭档案盒");

      return;

    }

    /* Close all other archives first */

    closeAllArchives();

    /* Open selected archive */

    item.classList.add("is-open");

    trigger.setAttribute("aria-expanded", "true");

    if (archiveDisplay) {
      archiveDisplay.classList.add("has-open");
    }

    const title = item.querySelector(
      ".archive-box-name"
    );

    const archiveName = title
      ? title.textContent.trim()
      : "当前档案";

    updateStatus(`当前已开启：${archiveName}`);

  }


  /* =======================================
     06. ARCHIVE BUTTON EVENTS
  ======================================= */

  archiveItems.forEach(item => {

    const trigger = item.querySelector(
      ".archive-box-trigger"
    );

    if (!trigger) return;

    trigger.addEventListener("click", () => {

      toggleArchive(item);

    });

    /* Initial accessibility state */

    trigger.setAttribute("aria-expanded", "false");

  });


  /* =======================================
     07. FILTER ARCHIVES
  ======================================= */

  filterButtons.forEach(button => {

    button.addEventListener("click", () => {

      const selectedCategory = button.dataset.filter;

      if (!selectedCategory) return;

      /* Close currently opened archive */

      closeAllArchives();

      let visibleCount = 0;

      archiveItems.forEach(item => {

        const itemCategory = item.dataset.category;

        const shouldShow =
          selectedCategory === "all" ||
          itemCategory === selectedCategory;

        item.hidden = !shouldShow;

        if (shouldShow) {
          visibleCount++;
        }

      });

      /* Update active filter */

      filterButtons.forEach(filterButton => {

        const isActive = filterButton === button;

        filterButton.classList.toggle(
          "active",
          isActive
        );

        filterButton.setAttribute(
          "aria-pressed",
          String(isActive)
        );

      });

      /* Update status */

      const filterLabel = button.textContent
        .replace(/\d+/g, "")
        .trim();

      if (selectedCategory === "all") {

        updateStatus(
          `全部档案 · ${visibleCount} 个分类`
        );

      } else {

        updateStatus(
          `${filterLabel} · 已显示对应档案`
        );

      }

    });

  });


  /* =======================================
     08. ESCAPE KEY
  ======================================= */

  document.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    const openedItem = document.querySelector(
      ".archive-item.is-open"
    );

    if (!openedItem) return;

    closeArchive(openedItem, true);

    updateStatus("已关闭档案盒");

  });


  /* =======================================
     09. HEADER SCROLL EFFECT
  ======================================= */

  function updateHeader() {

    if (!siteHeader) return;

    siteHeader.classList.toggle(
      "scrolled",
      window.scrollY > 30
    );

  }


  /* =======================================
     10. BACK TO TOP
  ======================================= */

  function updateBackToTop() {

    if (!backToTop) return;

    backToTop.classList.toggle(
      "visible",
      window.scrollY > 450
    );

  }

  if (backToTop) {

    backToTop.addEventListener("click", () => {

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });

    });

  }


  /* =======================================
     11. NAVIGATION ACTIVE STATE
  ======================================= */

  function updateActiveNavigation() {

    const scrollPosition =
      window.scrollY + window.innerHeight * 0.35;

    let currentSection = "";

    pageSections.forEach(section => {

      const sectionTop = section.offsetTop;
      const sectionBottom =
        sectionTop + section.offsetHeight;

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionBottom
      ) {

        currentSection = section.id;

      }

    });

    navLinks.forEach(link => {

      const target = link.getAttribute("href");

      const isActive =
        target === `#${currentSection}`;

      link.classList.toggle(
        "active",
        isActive
      );

    });

  }


  /* =======================================
     12. NAVIGATION SCROLL
  ======================================= */

  navLinks.forEach(link => {

    link.addEventListener("click", event => {

      const target = link.getAttribute("href");

      if (!target || !target.startsWith("#")) return;

      const section = document.querySelector(target);

      if (!section) return;

      event.preventDefault();

      section.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    });

  });


  /* =======================================
     13. SCROLL EVENT
  ======================================= */

  let scrollScheduled = false;

  window.addEventListener("scroll", () => {

    if (scrollScheduled) return;

    scrollScheduled = true;

    window.requestAnimationFrame(() => {

      updateHeader();

      updateBackToTop();

      updateActiveNavigation();

      scrollScheduled = false;

    });

  }, { passive: true });


  /* =======================================
     14. INITIAL STATE
  ======================================= */

  closeAllArchives();

  filterButtons.forEach(button => {

    const isActive = button.classList.contains("active");

    button.setAttribute(
      "aria-pressed",
      String(isActive)
    );

  });

  updateHeader();

  updateBackToTop();

  updateActiveNavigation();

  updateStatus("请选择一个档案盒，开启档案索引");

  console.log(
    "%cPERSONAL DIGITAL ARCHIVE",
    "color:#71816f;font-size:14px;font-weight:bold;"
  );

  console.log(
    "Archive interaction system initialized."
  );

});
