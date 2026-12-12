
/* =========================================================
   EBI — PERSONAL DIGITAL ARCHIVE
   MAIN JAVASCRIPT 5.0

   Architecture:
   01. Core & Utilities
   02. Navigation
   03. Mobile Navigation
   04. Header Scroll
   05. Archive Index
   06. Archive Keyboard
   07. Reveal Animations
   08. Back To Top
   09. Resize & Lifecycle

   Design:
   - Editorial archive interface
   - Five-category archive system
   - Expandable archive detail panels
   - Responsive navigation
   - Accessible interaction
   - Reduced-motion support
========================================================= */


document.addEventListener("DOMContentLoaded", () => {

    "use strict";


    /* =====================================================
       01. CORE & UTILITIES
    ===================================================== */

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        Array.from(parent.querySelectorAll(selector));


    const motionQuery = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const prefersReducedMotion = () =>
        motionQuery.matches;


    const BREAKPOINT = 760;

    const isMobile = () =>
        window.matchMedia(
            `(max-width: ${BREAKPOINT}px)`
        ).matches;


    const scrollToElement = element => {

        if (!element) return;

        element.scrollIntoView({

            behavior: prefersReducedMotion()
                ? "auto"
                : "smooth",

            block: "start"

        });

    };


    const debounce = (callback, delay = 150) => {

        let timer = null;

        return (...args) => {

            window.clearTimeout(timer);

            timer = window.setTimeout(() => {
                callback(...args);
            }, delay);

        };

    };


    /* =====================================================
       02. NAVIGATION
    ===================================================== */

    const siteHeader = $(".site-header");

    const siteNav = $("#site-nav");

    const navLinks = $$(".nav-link");

    const pageSections = $$(
        "main > section[id]"
    );


    const updateActiveNavigation = () => {

        if (!pageSections.length || !navLinks.length) {
            return;
        }


        const activationPoint =
            window.scrollY + window.innerHeight * 0.35;

        let currentSection = "";


        pageSections.forEach(section => {

            if (activationPoint >= section.offsetTop) {
                currentSection = section.id;
            }

        });


        navLinks.forEach(link => {

            const href = link.getAttribute("href");

            const active =
                href === `#${currentSection}`;

            link.classList.toggle(
                "is-active",
                active
            );

            if (active) {

                link.setAttribute(
                    "aria-current",
                    "location"
                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    };


    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            const href = link.getAttribute("href");

            if (!href || !href.startsWith("#")) return;

            const target = $(href);

            if (!target) return;

            event.preventDefault();

            scrollToElement(target);

            closeMobileMenu();


            if (history.replaceState) {

                history.replaceState(
                    null,
                    "",
                    href
                );

            }

        });

    });



    /* =====================================================
       03. MOBILE NAVIGATION
    ===================================================== */

    const menuToggle = $("#menu-toggle");


    const closeMobileMenu = () => {

        if (!menuToggle || !siteNav) return;

        menuToggle.classList.remove("active");

        siteNav.classList.remove("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "打开导航菜单"
        );

    };


    const openMobileMenu = () => {

        if (!menuToggle || !siteNav) return;

        menuToggle.classList.add("active");

        siteNav.classList.add("is-open");

        menuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        menuToggle.setAttribute(
            "aria-label",
            "关闭导航菜单"
        );

    };


    if (menuToggle && siteNav) {

        menuToggle.addEventListener("click", () => {

            const isOpen =
                menuToggle.getAttribute("aria-expanded") === "true";

            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }

        });


        document.addEventListener("click", event => {

            const clickedInside =
                siteNav.contains(event.target) ||
                menuToggle.contains(event.target);

            if (!clickedInside) {
                closeMobileMenu();
            }

        });


        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                const isOpen =
                    menuToggle.getAttribute("aria-expanded") === "true";

                if (isOpen) {

                    closeMobileMenu();

                    menuToggle.focus();

                }

            }

        });

    }



    /* =====================================================
       04. HEADER SCROLL
    ===================================================== */

    const updateHeader = () => {

        if (!siteHeader) return;

        siteHeader.classList.toggle(
            "is-scrolled",
            window.scrollY > 40
        );

    };



    /* =====================================================
       05. ARCHIVE INDEX
    ===================================================== */

    const Archive = (() => {

        const section = $("#archive");

        const cards = $$(".archive-card");

        const triggers = $$(
            "[data-archive-trigger]"
        );

        const detailArea = $(".archive-detail-area");

        const details = $$(
            ".archive-detail[data-detail]"
        );

        const status = $(
            "#archive-selection-status"
        );


        const CATEGORY_NAMES = {

            news: "新闻专题",

            creative: "创意创作",

            tech: "技术实验",

            research: "研究与实践",

            learning: "学习记录"

        };


        const state = {

            activeCategory: null,

            detailOpen: false

        };


        if (
            !section ||
            !cards.length ||
            !triggers.length ||
            !detailArea
        ) {

            return {

                init() {},

                open() {},

                close() {},

                destroy() {}

            };

        }


        /* ---------------------------------------------
           5.1 CATEGORY HELPERS
        --------------------------------------------- */

        const getCategoryName = category => {

            return CATEGORY_NAMES[category] || category;

        };


        const getActiveDetail = () => {

            return details.find(detail => {

                return (
                    detail.dataset.detail ===
                    state.activeCategory
                );

            }) || null;

        };


        /* ---------------------------------------------
           5.2 RENDER
        --------------------------------------------- */

        const render = () => {

            cards.forEach(card => {

                const trigger = $(
                    "[data-archive-trigger]",
                    card
                );

                if (!trigger) return;


                const category =
                    trigger.dataset.archiveTrigger;

                const active =
                    category === state.activeCategory;

                const expanded =
                    active && state.detailOpen;


                card.classList.toggle(
                    "is-active",
                    active
                );

                card.classList.toggle(
                    "is-expanded",
                    expanded
                );


                trigger.setAttribute(
                    "aria-expanded",
                    String(expanded)
                );

            });


            details.forEach(detail => {

                const visible =

                    state.detailOpen &&

                    detail.dataset.detail ===
                    state.activeCategory;


                detail.hidden = !visible;

                detail.classList.toggle(
                    "is-visible",
                    visible
                );

            });


            detailArea.classList.toggle(
                "is-open",
                state.detailOpen
            );


            if (status) {

                if (!state.activeCategory) {

                    status.textContent =
                        "选择一个分类，浏览对应档案。";

                } else {

                    const name = getCategoryName(
                        state.activeCategory
                    );

                    status.textContent = state.detailOpen
                        ? `${name} · 已展开`
                        : `${name} · 点击卡片查看内容`;

                }

            }

        };


        /* ---------------------------------------------
           5.3 OPEN CATEGORY
        --------------------------------------------- */

        const open = category => {

            if (!CATEGORY_NAMES[category]) return;


            state.activeCategory = category;

            state.detailOpen = true;


            render();

        };


        /* ---------------------------------------------
           5.4 CLOSE CATEGORY
        --------------------------------------------- */

        const close = () => {

            state.detailOpen = false;

            render();

        };


        /* ---------------------------------------------
           5.5 TOGGLE CATEGORY
        --------------------------------------------- */

        const toggle = category => {

            if (!CATEGORY_NAMES[category]) return;


            const sameCategory =
                state.activeCategory === category;


            if (sameCategory && state.detailOpen) {

                close();

                return;

            }


            open(category);

        };


        /* ---------------------------------------------
           5.6 BIND CARD EVENTS
        --------------------------------------------- */

        const bindEvents = () => {

            triggers.forEach(trigger => {

                trigger.addEventListener("click", () => {

                    const category =
                        trigger.dataset.archiveTrigger;

                    toggle(category);

                });

            });

        };


        /* ---------------------------------------------
           5.7 KEYBOARD NAVIGATION
        --------------------------------------------- */

        const handleKeyboard = event => {

            if (!section.contains(event.target)) return;


            const currentTrigger = event.target.closest(
                "[data-archive-trigger]"
            );

            if (!currentTrigger) return;


            const currentIndex = triggers.indexOf(
                currentTrigger
            );

            if (currentIndex === -1) return;


            let nextIndex = currentIndex;


            switch (event.key) {

                case "ArrowRight":

                case "ArrowDown":

                    nextIndex = Math.min(
                        currentIndex + 1,
                        triggers.length - 1
                    );

                    break;


                case "ArrowLeft":

                case "ArrowUp":

                    nextIndex = Math.max(
                        currentIndex - 1,
                        0
                    );

                    break;


                case "Home":

                    nextIndex = 0;

                    break;


                case "End":

                    nextIndex = triggers.length - 1;

                    break;


                case "Escape":

                    if (state.detailOpen) {

                        event.preventDefault();

                        close();

                        currentTrigger.focus();

                    }

                    return;


                default:

                    return;

            }


            event.preventDefault();

            triggers[nextIndex].focus();

        };


        /* ---------------------------------------------
           5.8 INITIALIZATION
        --------------------------------------------- */

        const init = () => {

            bindEvents();

            document.addEventListener(
                "keydown",
                handleKeyboard
            );

            render();

        };


        /* ---------------------------------------------
           5.9 CLEANUP
        --------------------------------------------- */

        const destroy = () => {

            document.removeEventListener(
                "keydown",
                handleKeyboard
            );

        };


        return {

            init,

            open,

            close,

            toggle,

            render,

            destroy

        };

    })();


    Archive.init();



    /* =====================================================
       06. REVEAL ANIMATIONS
    ===================================================== */

    const revealElements = $$(".reveal");


    if (
        revealElements.length &&
        "IntersectionObserver" in window
    ) {

        const revealObserver = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (!entry.isIntersecting) return;

                    entry.target.classList.add(
                        "is-visible"
                    );

                    revealObserver.unobserve(
                        entry.target
                    );

                });

            },

            {

                threshold: 0.12,

                rootMargin: "0px 0px -40px 0px"

            }

        );


        revealElements.forEach(element => {

            revealObserver.observe(element);

        });

    } else {

        revealElements.forEach(element => {

            element.classList.add("is-visible");

        });

    }



    /* =====================================================
       07. BACK TO TOP
    ===================================================== */

    const backToTop = $(
        ".back-to-top"
    );


    const updateBackToTop = () => {

        if (!backToTop) return;

        backToTop.classList.toggle(
            "is-visible",
            window.scrollY > 300
        );

    };


    if (backToTop) {

        backToTop.addEventListener("click", event => {

            event.preventDefault();

            window.scrollTo({

                top: 0,

                behavior: prefersReducedMotion()
                    ? "auto"
                    : "smooth"

            });

            if (history.replaceState) {

                history.replaceState(
                    null,
                    "",
                    "#top"
                );

            }

        });

    }



    /* =====================================================
       08. SCROLL EVENT
    ===================================================== */

    let scrollScheduled = false;


    const updateScrollState = () => {

        updateHeader();

        updateActiveNavigation();

        updateBackToTop();

        scrollScheduled = false;

    };


    const requestScrollUpdate = () => {

        if (scrollScheduled) return;

        scrollScheduled = true;

        window.requestAnimationFrame(
            updateScrollState
        );

    };


    window.addEventListener(

        "scroll",

        requestScrollUpdate,

        { passive: true }

    );



    /* =====================================================
       09. RESIZE & LIFECYCLE
    ===================================================== */

    const handleResize = debounce(() => {

        if (!isMobile()) {

            closeMobileMenu();

        }

    }, 150);


    window.addEventListener(
        "resize",
        handleResize,
        { passive: true }
    );


    /* Motion preference change */

    if (motionQuery.addEventListener) {

        motionQuery.addEventListener("change", () => {

            document.documentElement.classList.toggle(
                "reduce-motion",
                prefersReducedMotion()
            );

        });

    }


    /* Initial state */

    document.documentElement.classList.toggle(
        "reduce-motion",
        prefersReducedMotion()
    );

    updateScrollState();


    /* Final status */

    console.info(
        "Ebi — Personal Digital Archive | Main JS 5.0 initialized."
    );


});
