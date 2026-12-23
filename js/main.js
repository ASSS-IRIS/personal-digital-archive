        /* ==================================================================
           Ebi Personal Digital Archive — behaviour.
           All content lives in the HTML. This file only adds behaviour, and the page
           stays complete without it: navigation, links, the card front and both contact
           channels work before a single line of this runs.

           Modules: Lock · clipboard · Prefs · Intro · Greet · Today · Spy · Reveal · Route ·
                    Cue · Lens · Dot · Works · Annotate · Phone · Views · Card · Menu
           Nothing on the page scrolls or plays by itself. What keeps moving: the clock in the
           dateline (one tick a second, paused in a hidden tab), three slow CSS loops (breathing
           dots, the disc, the scroll cue) and the ring of the waiting call in the preview until
           it is answered. All of them stop when the visitor turns motion off.
           The dot moves only with the pointer, and rests when it leaves.
           ================================================================== */
        (function () {
            "use strict";

            const $ = (selector, scope) => (scope || document).querySelector(selector);
            const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
            const root = document.documentElement;
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
            const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
            const motionOff = () => root.dataset.motion === "off";
            const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
            const listen = (query, handler) => { if (query.addEventListener) { query.addEventListener("change", handler); } else if (query.addListener) { query.addListener(handler); } };

            const store = {
                get(key) { try { return localStorage.getItem(key); } catch (error) { return null; } },
                set(key, value) { try { localStorage.setItem(key, value); } catch (error) { /* storage blocked: keep the choice for this visit only */ } }
            };

            /* ---------- scroll lock, shared by the menu sheet and the category views; the dot listens
               for every lock, so that it is above the dialog that caused it ---------- */
            const Lock = (() => {
                let count = 0;
                const opening = [];
                const closing = [];
                return {
                    on() { count += 1; root.classList.add("is-locked"); opening.forEach((run) => run()); },
                    off() { count = Math.max(0, count - 1); if (!count) { root.classList.remove("is-locked"); closing.forEach((run) => run()); } },
                    hook(open, close) { opening.push(open); closing.push(close); }
                };
            })();

            /* ---------- clipboard, with a fallback where the Clipboard API is unavailable ---------- */
            const copyText = async (text) => {
                try {
                    if (navigator.clipboard && window.isSecureContext) {
                        await navigator.clipboard.writeText(text);
                        return true;
                    }
                } catch (error) { /* permission denied: fall through to the selection method */ }

                const field = document.createElement("textarea");
                field.value = text;
                field.setAttribute("readonly", "");
                field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
                document.body.appendChild(field);
                field.select();
                let ok = false;
                try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
                field.remove();
                return ok;
            };

            /* feedback that does not depend on colour alone: the label changes and a live region speaks */
            const confirm = (button, label, message) => {
                const original = button.dataset.label || button.textContent;
                button.dataset.label = original;
                button.textContent = label;
                button.classList.add("is-done");
                const live = $("[data-copy-status]");
                if (live) { live.textContent = message; }
                window.setTimeout(() => {
                    button.textContent = original;
                    button.classList.remove("is-done");
                    if (live && live.textContent === message) { live.textContent = ""; }
                }, 2000);
            };

            const Copy = {
                init() {
                    $$("[data-copy], [data-copy-url]").forEach((button) => button.addEventListener("click", async () => {
                        const isUrl = button.hasAttribute("data-copy-url");
                        const card = button.closest("[data-card]");
                        const text = isUrl ? ((card && card.dataset.url) || location.href) : button.dataset.copy;
                        const noun = isUrl ? "网址" : "邮箱地址";
                        const ok = await copyText(text);
                        confirm(button, ok ? "已复制" : "复制失败", ok ? noun + "已复制" : "复制失败，请手动复制" + noun);
                    }));
                }
            };

            /* ---------- theme & motion preferences (the first paint is handled in <head>) ---------- */
            const Prefs = (() => {
                const themeButton = $("[data-theme-toggle]");
                const meta = $('meta[name="theme-color"]');

                const paint = () => {
                    const night = root.dataset.theme === "night";
                    if (themeButton) { themeButton.setAttribute("aria-label", night ? "切换到日间模式" : "切换到夜间模式"); }
                    if (meta) { meta.setAttribute("content", night ? "#171613" : "#f4f0e6"); }
                    $$("[data-motion-btn]").forEach((button) => button.setAttribute("aria-pressed", String((button.dataset.motionBtn === "off") === motionOff())));
                };

                const onReduceChange = () => {
                    if (store.get("ebi-motion")) { return; }     // the visitor chose explicitly: leave it
                    if (reduce.matches) { root.dataset.motion = "off"; } else { delete root.dataset.motion; }
                    Lens.reset();
                    Today.sync();
                    paint();
                };

                return {
                    init() {
                        if (themeButton) {
                            themeButton.addEventListener("click", () => {
                                const night = root.dataset.theme !== "night";
                                root.dataset.theme = night ? "night" : "day";
                                store.set("ebi-theme", night ? "night" : "day");
                                paint();
                            });
                        }

                        $$("[data-motion-btn]").forEach((button) => button.addEventListener("click", () => {
                            if (button.dataset.motionBtn === "off") { root.dataset.motion = "off"; } else { delete root.dataset.motion; }
                            store.set("ebi-motion", button.dataset.motionBtn);
                            Intro.finish();
                            Reveal.showAll();
                            Lens.reset();
                            Today.sync();
                            paint();
                        }));

                        if (reduce.addEventListener) { reduce.addEventListener("change", onReduceChange); }
                        else if (reduce.addListener) { reduce.addListener(onReduceChange); }

                        paint();
                    }
                };
            })();

            /* ---------- the opening ----------
               Drawn entirely in CSS on a fixed timeline (see "the opening" in style.css), so it
               always finishes even if this file never runs. Here it is only recorded as seen
               (once per browsing session) and ended early the moment the visitor does anything. */
            const Intro = (() => {
                const KEY = "ebi-intro";
                const skip = $("[data-intro-skip]");
                let pending = root.classList.contains("is-intro");

                const onKey = (event) => {
                    if (event.key !== "Shift" && event.key !== "Control" && event.key !== "Alt" && event.key !== "Meta" && event.key !== "CapsLock") { finish(); }
                };
                const onPointer = (event) => { if (!event.target.closest("[data-intro-skip]")) { finish(); } };
                const onScrollIntent = () => finish();

                function finish() {
                    if (!pending) { return; }
                    pending = false;
                    root.classList.remove("is-intro");
                    try { sessionStorage.setItem(KEY, "1"); } catch (error) { /* storage blocked: the opening simply plays again next time */ }
                    if (skip) { skip.hidden = true; }
                    document.removeEventListener("keydown", onKey);
                    document.removeEventListener("pointerdown", onPointer);
                    window.removeEventListener("wheel", onScrollIntent);
                    window.removeEventListener("touchmove", onScrollIntent);
                }

                return {
                    finish,
                    init() {
                        if (!pending) { if (skip) { skip.hidden = true; } return; }
                        if (skip) { skip.addEventListener("click", finish); }
                        document.addEventListener("keydown", onKey);
                        document.addEventListener("pointerdown", onPointer);
                        window.addEventListener("wheel", onScrollIntent, { passive: true });
                        window.addEventListener("touchmove", onScrollIntent, { passive: true });
                        window.setTimeout(finish, 2400);          // the timeline has run its course
                    }
                };
            })();

            /* ---------- greeting, from the visitor's own clock ---------- */
            const Greet = (() => {
                const element = $("[data-greet]");
                if (!element) { return; }
                const hour = new Date().getHours();
                const word = hour < 5 ? "夜深了" : hour < 11 ? "早上好" : hour < 13 ? "中午好" : hour < 18 ? "下午好" : "晚上好";
                element.textContent = word + "，欢迎来访";
            })();

            /* ---------- scroll-spy: the navigation always says where you are ---------- */
            const Spy = (() => {
                const links = $$("[data-spy-link]");
                let current = "";
                let pinned = "";

                const set = (id) => links.forEach((link) => {
                    if (link.dataset.spyLink === id) { link.setAttribute("aria-current", "true"); }
                    else { link.removeAttribute("aria-current"); }
                });

                return {
                    pin(id) { pinned = id; set(id); },
                    unpin() { pinned = ""; set(current); },
                    init() {
                        if (!("IntersectionObserver" in window) || !links.length) { return; }
                        const observer = new IntersectionObserver((entries) => {
                            entries.forEach((entry) => {
                                if (!entry.isIntersecting) { return; }
                                current = entry.target.id;
                                if (!pinned) { set(current); }
                            });
                        }, { rootMargin: "-45% 0px -50% 0px" });
                        $$("main section[id]").forEach((section) => observer.observe(section));
                    }
                };
            })();

            /* ---------- reveals: content is visible unless JS is known to be running ---------- */
            const Reveal = (() => {
                const items = $$(".reveal");
                const show = (element) => element.classList.add("is-in");
                return {
                    showAll() { items.forEach(show); },
                    init() {
                        if (motionOff() || !("IntersectionObserver" in window)) { items.forEach(show); return; }
                        const observer = new IntersectionObserver((entries) => {
                            entries.forEach((entry) => {
                                if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
                            });
                        }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
                        items.forEach((element) => observer.observe(element));
                    }
                };
            })();

            /* ---------- in-page links: one ink band announces the jump, focus follows the visitor ---------- */
            const Route = (() => {
                const band = $(".wipe");
                const names = { home: "首页", works: "精选作品", archive: "档案", about: "关于我", contact: "保持联系", top: "页首" };
                let midwayTimer = 0;
                let endTimer = 0;

                /* sweep(name, number, midway): the band crosses the page; midway() runs while it holds the screen */
                const sweep = (name, number, midway) => {
                    if (!band || motionOff() || root.classList.contains("is-intro")) { midway(); return; }
                    $(".wipe-num", band).textContent = number || "";
                    $(".wipe-zh", band).textContent = name || "";
                    window.clearTimeout(midwayTimer);
                    window.clearTimeout(endTimer);
                    band.classList.remove("is-running");
                    void band.offsetWidth;                     // restart the animation from its first frame
                    band.classList.add("is-running");
                    midwayTimer = window.setTimeout(midway, 400);
                    endTimer = window.setTimeout(() => band.classList.remove("is-running"), 900);
                };

                const land = (id, target) => {
                    if (id === "top") { window.scrollTo({ top: 0, behavior: "instant" }); }
                    else { target.scrollIntoView({ block: "start", behavior: "instant" }); }
                    target.focus({ preventScroll: true });
                    if (names[id]) { history.pushState(null, "", "#" + id); }
                };

                return {
                    sweep,
                    init() {
                        document.addEventListener("click", (event) => {
                            const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
                            if (!link) { return; }
                            const id = link.getAttribute("href").slice(1);
                            const target = document.getElementById(id);
                            if (!target) { return; }
                            if (!names[id]) { target.focus({ preventScroll: true }); return; }      // e.g. the skip link
                            event.preventDefault();
                            sweep(names[id], "", () => land(id, target));
                        });
                    }
                };
            })();

            /* ---------- today: the visitor's own date and time, in the dateline above the name ---------- */
            const Today = (() => {
                const date = $("[data-date]");
                const clock = $("[data-clock]");
                if (!date && !clock) { return { init() {}, sync() {} }; }
                const pad = (value) => String(value).padStart(2, "0");
                const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
                let timer = 0;

                const paint = () => {
                    const now = new Date();
                    if (date) { date.textContent = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) + " 星期" + WEEK[now.getDay()]; }
                    if (clock) { clock.textContent = pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds()); }
                };

                const stop = () => { window.clearInterval(timer); timer = 0; };

                /* with motion off the dateline shows one moment and stays still */
                const sync = () => {
                    if (motionOff()) { stop(); return; }
                    paint();
                    if (!timer) { timer = window.setInterval(paint, 1000); }
                };

                return {
                    sync,
                    init() {
                        paint();
                        sync();
                        document.addEventListener("visibilitychange", () => {        // no ticking in a hidden tab
                            if (document.hidden) { window.clearInterval(timer); timer = 0; }
                            else { sync(); }
                        });
                    }
                };
            })();

            /* ---------- the scroll cue steps aside once the page moves ---------- */
            const Cue = {
                init() {
                    let frame = 0;
                    const paint = () => { frame = 0; root.classList.toggle("is-scrolled", window.scrollY > 60); };
                    window.addEventListener("scroll", () => { if (!frame) { frame = requestAnimationFrame(paint); } }, { passive: true });
                    paint();
                }
            };

            /* ---------- the plate answers the pointer and the page ----------
               The same pointer that moves the dot tells the plate where it is: the plate gets two numbers
               (−1 to 1), and the stylesheet decides how far each shape moves. The hero's box is read once
               and kept until the page scrolls or resizes; nothing is written while the plate is still. */
            const Lens = (() => {
                const hero = $(".hero");
                const plate = hero ? $(".hero-plate", hero) : null;
                if (!hero || !plate) { return { reset() {}, init() {} }; }
                let aimX = 0;
                let aimY = 0;
                let px = 0;
                let py = 0;
                let frame = 0;
                let box = 0;
                let scrollFrame = 0;
                let lastScroll = -1;

                const tick = () => {
                    px += (aimX - px) * 0.1;
                    py += (aimY - py) * 0.1;
                    plate.style.setProperty("--px", px.toFixed(3));
                    plate.style.setProperty("--py", py.toFixed(3));
                    frame = Math.abs(aimX - px) > 0.002 || Math.abs(aimY - py) > 0.002 ? requestAnimationFrame(tick) : 0;
                };
                const wake = () => { if (!frame) { frame = requestAnimationFrame(tick); } };

                return {
                    reset() { aimX = 0; aimY = 0; wake(); },
                    init() {
                        const take = (event) => {
                            if (!finePointer.matches || motionOff() || event.pointerType !== "mouse") { return; }
                            const r = box || (box = hero.getBoundingClientRect());
                            aimX = clamp((event.clientX - r.left) / r.width * 2 - 1, -1, 1);
                            aimY = clamp((event.clientY - r.top) / r.height * 2 - 1, -1, 1);
                            wake();
                        };
                        hero.addEventListener("pointerenter", take);
                        hero.addEventListener("pointermove", take);
                        hero.addEventListener("pointerleave", () => { box = 0; this.reset(); });
                        listen(finePointer, Lens.reset);

                        /* scrolling on down the page carries the plate's shapes away at their own depths.
                           One read a frame at most, nothing written while the hero is out of sight. */
                        const onScroll = () => {
                            box = 0;
                            if (scrollFrame) { return; }
                            scrollFrame = requestAnimationFrame(() => {
                                scrollFrame = 0;
                                const depth = motionOff() ? 0 : Math.min(window.scrollY, window.innerHeight);
                                if (depth !== lastScroll) { lastScroll = depth; plate.style.setProperty("--sy", depth.toFixed(0)); }
                            });
                        };
                        window.addEventListener("scroll", onScroll, { passive: true });
                        window.addEventListener("resize", () => { box = 0; });
                    }
                };
            })();
            /* ---------- the dot: the orange period of the mark, handed to the pointer ----------
               One follower for the whole page. It leaves the wordmark once the opening is over and the
               pointer is known, follows from then on, takes its shape from what is under the pointer, and
               goes back into the mark when the pointer leaves the window. On a touch screen and with
               motion off it never leaves. The host sits in the top layer (a manual popover), so it stays
               above the dialogs; where the top layer is not available the system cursor takes over while
               a dialog is open. Nothing reads layout inside an animation frame. */
            const Dot = (() => {
                const DOT = 7;                     // the radius of the dot, in CSS pixels
                const RATE = 26;                   // how quickly it follows the pointer, per second
                const OUT = 420;                   // the handoff, from the mark to the pointer, in ms
                const BACK = 320;                  // the way back
                const NATIVE = "input, textarea, select, iframe, [contenteditable]:not([contenteditable='false'])";
                const CONTROL = "a[href], button, [role='button'], [role='tab'], summary, label";
                const TEXT = "p, li, dd, dt, small, b, strong, em, span, h1, h2, h3, h4, h5, h6, blockquote, figcaption, time, td, th, pre, code";
                const TAPPABLE = "a[href], button, [role='button'], [role='tab'], label, .pcard, .work-stage, .cat-art";
                const WAVE = [{ opacity: .7, scale: .5 }, { opacity: 0, scale: 1.9 }];

                const host = document.createElement("div");
                host.className = "ebi-dot";
                host.setAttribute("aria-hidden", "true");
                const layered = typeof host.showPopover === "function";
                if (layered) { host.setAttribute("popover", "manual"); }     // its way into the top layer, above the dialogs
                host.dataset.form = "hide";
                host.innerHTML = '<i class="ed-core"></i><i class="ed-ring"></i><i class="ed-bar"></i><i class="ed-view"></i><i class="ed-wave"></i>';
                const wave = $(".ed-wave", host);
                const touch = document.createElement("i");
                touch.className = "ebi-touch";
                touch.setAttribute("aria-hidden", "true");
                const hero = $(".hero");
                const period = hero ? $(".mk-period", hero) : null;
                const lens = hero ? $(".lens", hero) : null;

                let on = false;                     // the system runs on this device, right now
                let held = false;                   // a dialog is open and the dot cannot be above it
                let home = true;                    // the dot rests in the mark
                let known = false;                  // a pointer position has been seen
                let x = 0, y = 0, tx = 0, ty = 0;   // where the dot is, where the pointer is
                let frame = 0;
                let last = 0;
                let pressed = false;
                let form = "hide";
                let inHero = false;
                let heroBox = 0;
                let flight = null;                  // { out, p, fromX, fromY, fromS, toX, toY, toS, ms }

                const enabled = () => finePointer.matches && !motionOff();
                const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

                /* where the period of the wordmark is on screen, and how large compared with the dot */
                const socket = () => {
                    if (!period) { return null; }
                    const r = period.getBoundingClientRect();
                    if (!r.width) { return null; }
                    return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width / (DOT * 2), seen: r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth };
                };

                const paint = () => {
                    host.style.transform = "translate3d(" + x.toFixed(1) + "px, " + y.toFixed(1) + "px, 0)";
                    if (lens) {                     // the welcome ring keeps its place in the hero and is centred on the dot
                        const b = heroBox || (heroBox = hero.getBoundingClientRect());
                        lens.style.setProperty("--mx", (x - b.left).toFixed(1) + "px");
                        lens.style.setProperty("--my", (y - b.top).toFixed(1) + "px");
                    }
                };

                const rest = () => {
                    flight = null;
                    home = true;
                    root.classList.remove("is-dot-out", "has-dot");
                    if (hero) { hero.classList.remove("is-pointing", "is-retract"); }
                    form = "hide";
                    host.dataset.form = form;
                    host.classList.remove("is-press");
                    pressed = false;
                    if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
                };

                const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

                const tick = (now) => {
                    const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
                    last = now;
                    if (flight) {
                        flight.p = Math.min(1, flight.p + dt * 1000 / flight.ms);
                        const e = ease(flight.p);
                        const gx = flight.out ? tx : flight.toX;        // leaving the mark, it aims at the pointer as it is now
                        const gy = flight.out ? ty : flight.toY;
                        x = flight.fromX + (gx - flight.fromX) * e;
                        y = flight.fromY + (gy - flight.fromY) * e;
                        host.style.scale = (flight.fromS + ((flight.out ? 1 : flight.toS) - flight.fromS) * e).toFixed(3);
                        paint();
                        if (flight.p < 1) { frame = requestAnimationFrame(tick); return; }
                        const arrived = flight.out;
                        flight = null;
                        if (!arrived) { rest(); return; }
                        look(document.elementFromPoint(x, y));            // the first thing it lands on
                    }
                    const k = 1 - Math.exp(-dt * (pressed ? 70 : RATE));
                    x += (tx - x) * k;
                    y += (ty - y) * k;
                    paint();
                    frame = Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
                };

                /* the handoff: out of the mark, along a straight line, shrinking as it goes */
                const depart = () => {
                    if (!on || held || !home || !known || root.classList.contains("is-intro")) { return; }
                    const s = socket();
                    home = false;
                    root.classList.add("is-dot-out", "has-dot");
                    form = "dot";
                    host.dataset.form = form;
                    if (!s || !s.seen) {           // the mark is off screen: the dot simply is where the pointer is
                        x = tx;
                        y = ty;
                        host.style.scale = "1";
                        paint();
                        if (host.animate) { host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }); }
                        look(document.elementFromPoint(x, y));
                        return;
                    }
                    x = s.x;
                    y = s.y;
                    host.style.scale = s.s.toFixed(3);
                    paint();
                    flight = { out: true, p: 0, fromX: s.x, fromY: s.y, fromS: s.s, toX: 0, toY: 0, toS: 1, ms: OUT };
                    wake();
                };

                /* the pointer is gone: the dot returns to its place in the mark */
                const returnHome = () => {
                    if (home) { return; }
                    pressed = false;
                    host.classList.remove("is-press");
                    const s = socket();
                    if (s && s.seen) {
                        flight = { out: false, p: 0, fromX: x, fromY: y, fromS: Number(host.style.scale) || 1, toX: s.x, toY: s.y, toS: s.s, ms: BACK };
                        wake();
                    } else if (host.animate) {
                        host.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in" }).onfinish = rest;
                    } else { rest(); }
                };

                const leave = () => { known = false; if (on && !home) { returnHome(); } };

                /* the shape under a target: an explicit data-dot word wins, then a control (a ring), then
                   text (a bar); a data-dot-form zone inside a control speaks for that control */
                const shapeOf = (target) => {
                    let zone = "";
                    let texty = false;
                    for (let element = target instanceof Element ? target : null, n = 0; element && element !== document.body && n < 16; element = element.parentElement, n += 1) {
                        if (element.hasAttribute("data-dot")) { return element.dataset.dot; }
                        if (element.matches(NATIVE)) { return "hide"; }
                        if (element.matches(CONTROL)) { return zone || "ring"; }
                        if (!zone && element.hasAttribute("data-dot-form")) { zone = element.dataset.dotForm; }
                        if (element.matches(TEXT)) { texty = true; }
                    }
                    return zone || (texty ? "text" : "dot");
                };

                const look = (target) => {
                    if (!on || home || (flight && flight.out) || !target) { return; }
                    const zone = target instanceof Element ? target.closest("[data-dot-live]") : null;
                    inHero = Boolean(hero && zone && zone.dataset.dotLive === "hero");
                    const next = shapeOf(target);
                    form = next === "native" ? "hide" : next;
                    host.dataset.form = form;
                    if (hero) {
                        hero.classList.toggle("is-pointing", inHero && form === "lens");
                        hero.classList.toggle("is-retract", inHero && form !== "lens");
                    }
                };

                /* on a touch screen a tap leaves one short ring where the finger landed */
                const ripple = (event) => {
                    if (motionOff() || !(event.target instanceof Element) || !event.target.closest(TAPPABLE)) { return; }
                    touch.style.transform = "translate3d(" + event.clientX + "px, " + event.clientY + "px, 0)";
                    if (touch.animate) { touch.animate([{ opacity: .8, scale: .5 }, { opacity: 0, scale: 1.5 }], { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" }); }
                };

                document.addEventListener("pointermove", (event) => {
                    if (event.pointerType === "touch") { return; }
                    tx = event.clientX;
                    ty = event.clientY;
                    if (!on) { return; }
                    known = true;
                    if (home) { depart(); return; }
                    if (flight && !flight.out) { return; }       // on its way back into the mark: it waits there
                    wake();
                }, { passive: true });
                document.addEventListener("pointerover", (event) => { if (event.pointerType !== "touch") { look(event.target); } }, { passive: true });
                document.addEventListener("pointerdown", (event) => {
                    if (event.pointerType === "touch") { ripple(event); return; }
                    if (!on || home) { return; }
                    pressed = true;
                    host.classList.add("is-press");
                    if (flight && flight.out) { flight.p = 1; }  // a click does not wait for the handoff
                    wake();
                }, { passive: true });
                const release = (again) => {
                    if (!pressed) { return; }
                    pressed = false;
                    host.classList.remove("is-press");
                    if (again && form !== "hide" && wave.animate) { wave.animate(WAVE, { duration: 460, easing: "cubic-bezier(.2,.7,.2,1)" }); }
                };
                document.addEventListener("pointerup", () => release(true), { passive: true });
                document.addEventListener("pointercancel", () => release(false), { passive: true });

                /* the pointer has left the window (a frame counts as leaving: the cursor there is not ours) */
                let over = null;
                document.addEventListener("pointerover", (event) => { over = event.target; }, { passive: true });
                document.addEventListener("mouseout", (event) => {
                    if (event.relatedTarget || (over instanceof Element && over.closest("iframe"))) { return; }
                    leave();
                });

                const sync = () => {
                    if (document.hidden) { leave(); }
                    if (!enabled() || held) { if (on || !home) { rest(); } on = false; return; }
                    on = true;                                // it stays in the mark until the pointer moves
                };

                /* every dialog goes into the top layer after the dot. Once that dialog is open (the lock is
                   taken a moment before showModal), the dot goes in again, on top of it */
                let pending = 0;
                const raiseNow = () => {
                    pending = 0;
                    try { if (host.matches(":popover-open")) { host.hidePopover(); } host.showPopover(); } catch (error) { /* not in the top layer: nothing to raise */ }
                    if (!home) { look(document.elementFromPoint(x, y)); }
                };
                const raise = () => {
                    if (!layered) { held = true; sync(); return; }
                    if (!pending) { pending = window.setTimeout(raiseNow, 0); }
                };
                const settle = () => {
                    if (!layered) { held = false; sync(); if (!home && known) { root.classList.add("has-dot"); look(document.elementFromPoint(x, y)); } }
                };

                /* the opening is over and the pointer is already here: the handoff happens by itself */
                new MutationObserver(() => { if (on && known && home && !root.classList.contains("is-intro")) { depart(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });

                return {
                    init() {
                        document.body.appendChild(host);
                        document.body.appendChild(touch);
                        if (layered) { try { host.showPopover(); } catch (error) { /* it is raised when a dialog opens */ } }
                        Lock.hook(raise, settle);
                        Motion.on(sync);
                        listen(finePointer, sync);
                        document.addEventListener("visibilitychange", sync);
                        const drop = () => { heroBox = 0; if (lens && !home) { paint(); } };
                        window.addEventListener("scroll", drop, { passive: true });
                        window.addEventListener("resize", drop);
                        sync();
                    },
                    point() { return { x, y }; }
                };
            })();

            /* ---------- selected works: the chosen few, each with its picture and its words side by side ----------
            Every work is an <article class="work"> in the HTML, and nothing on show changes by itself. This
            writes the index inside each category view from the same entries, so a work is written once, and
            points out for a moment the work that About has named. */
            const Works = (() => {
                const holder = $("[data-works]");
                if (!holder) { return { init() {} }; }
                const entries = $$(".work", holder);
const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const STATE = { done: "已完成", doing: "进行中", planned: "规划中", paused: "暂停", tbd: "状态待确认" };
                const tagsOf = (work) => (work.dataset.tags || "").split("|").map((tag) => tag.trim()).filter(Boolean);
                $$("dialog.view[data-view]").forEach((dialog) => {
                    const mine = $$(".work", holder).filter((work) => work.dataset.cat === dialog.dataset.view);
                    const box = $("[data-cat-list]", dialog);
                    if (!mine.length || !box) { return; }
                    const list = document.createElement("ul");
                    list.className = "view-list";
                    list.innerHTML = mine.map((work, i) => {
                        const link = $(".work-actions a", work);
                        const state = work.dataset.status || "";
                        const brief = $(".work-brief", work);
                        const way = link
                            ? '<a class="btn btn-small" href="' + link.getAttribute("href") + '" target="_blank" rel="noopener noreferrer">打开作品<span class="sr-only">（在新标签页打开）</span></a>'
                            : '<span class="item-note">' + (state === "tbd" ? "资料待补充" : "暂无公开入口") + "</span>";
                        return '<li class="view-item" data-status="' + esc(state) + '"><span class="item-no">' + String(i + 1).padStart(2, "0") + '</span><div class="item-main"><p class="item-line"><b>' + esc($(".work-title", work).textContent) + "</b>" + (work.dataset.featured !== "false" ? '<span class="item-flag">精选</span>' : "") + (STATE[state] ? '<span class="item-status">' + STATE[state] + "</span>" : "") + "</p>" + (brief ? "<small>" + esc(brief.textContent) + "</small>" : "") + (tagsOf(work).length ? '<ul class="item-tags" aria-label="标签">' + tagsOf(work).map((tag) => "<li>" + esc(tag) + "</li>").join("") + "</ul>" : "") + "</div>" + way + "</li>";
                    }).join("");

                    /* one chip per tag in this category; a chip keeps the entries that carry its tag */
                    const names = [...new Set(mine.flatMap(tagsOf))];
                    const bar = document.createElement("div");
                    bar.className = "tag-bar";
                    bar.setAttribute("role", "group");
                    bar.setAttribute("aria-label", "按标签筛选");
                    bar.innerHTML = ['<button type="button" class="tag" aria-pressed="true" data-tag="">全部</button>'].concat(names.map((tag) => '<button type="button" class="tag" aria-pressed="false" data-tag="' + esc(tag) + '">' + esc(tag) + "</button>")).join("");
                    bar.addEventListener("click", (event) => {
                        const chip = event.target.closest("[data-tag]");
                        if (!chip) { return; }
                        $$("[data-tag]", bar).forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
                        const tag = chip.dataset.tag;
                        $$(".view-item", list).forEach((item, n) => { item.hidden = Boolean(tag) && !tagsOf(mine[n]).includes(tag); });
                    });

                    const empty = $(".view-empty", box);
                    if (empty) { empty.remove(); }
                    box.append(bar, list);
                });

                /* the stage of a category view carries the same picture as the category's card */
                $$("[data-view-art]").forEach((stageArt) => {
                    const art = $('.cats .cat[data-cat="' + stageArt.dataset.viewArt + '"] .cat-art');
                    if (art) {
                        const copy = art.cloneNode(true);
                        // the copy is shown larger than the card, so it asks for the larger file
                        $$("img", copy).forEach((img) => { img.sizes = "(min-width: 861px) 560px, 272px"; });
                        stageArt.appendChild(copy);
                    }
                });
                /* About names a work: once the page has swept to this section, that work is pointed out for a moment */
                let mark = 0;
                document.addEventListener("click", (event) => {
                    const jump = event.target instanceof Element ? event.target.closest("[data-work-jump]") : null;
                    const work = jump ? entries.find((entry) => entry.dataset.work === jump.dataset.workJump) : null;
                    if (!work || work.dataset.featured === "false") { return; }
                    window.clearTimeout(mark);
                    const still = motionOff();
                    // the band sweeps for 900 ms before the section stands where it will
                    window.setTimeout(() => { work.scrollIntoView({ block: "nearest", behavior: "instant" }); }, still ? 0 : 950);
                    work.classList.add("is-pointed");
                    mark = window.setTimeout(() => { work.classList.remove("is-pointed"); }, still ? 1800 : 2800);
                });
            return { init() {} };
            })();

            /* ---------- typed previews: each kind of work knows how to start, stop and reset itself ----------
               A video plays only on the work on show, only while it is being looked at, and never two at once.
               A live page is loaded only when the visitor asks for it and is put down when the work leaves. */
            const Previews = (() => {
                const allowed = () => !motionOff() && !document.hidden;
                return {
                    run(work, active, visible) {
                        const video = $("video", work);
                        if (video) {
                            if (active && visible && allowed()) { video.play().catch(() => { /* autoplay refused: the poster stays */ }); }
                            else { video.pause(); }
                        }
                        const frame = $("iframe", work);
                        if (frame && !active) { frame.hidden = true; frame.src = "about:blank"; }
                    },
                    init() {
                        document.addEventListener("click", (event) => {
                            const button = event.target.closest("[data-live]");
                            if (!button) { return; }
                            const frame = $("iframe", button.closest(".work-stage"));
                            if (!frame) { return; }
                            frame.src = frame.dataset.src;
                            frame.hidden = false;
                            button.hidden = true;
                        });
                        Motion.on(() => $$("[data-works] video").forEach((video) => { if (!allowed()) { video.pause(); } }));
                    }
                };
            })();

            /* ---------- the annotated picture: pointing at a note marks its place, and only that ----------
               Every note can be read without this. A pointer marks while it rests on a note; the keyboard
               and a finger mark until the focus moves on. */
            const Annotate = {
                init() {
                    $$("[data-annot]").forEach((media) => {
                        const figure = media.closest(".annot");
                        const notes = $$("[data-note]", figure);
                        const status = $("[data-annot-status]", figure);

                        const mark = (note, on) => {
                            const number = note.dataset.note;
                            if (on) { figure.dataset.focus = number; }
                            else if (figure.dataset.focus === number) { delete figure.dataset.focus; }
                            note.setAttribute("aria-pressed", String(on));
                            if (status) { status.textContent = on ? "已在图上标出第 " + number + " 点" : ""; }
                        };

                        notes.forEach((note) => {
                            note.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { mark(note, true); } });
                            note.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse" && document.activeElement !== note) { mark(note, false); } });
                            note.addEventListener("focus", () => mark(note, true));
                            note.addEventListener("blur", () => mark(note, false));
                            note.addEventListener("click", () => mark(note, true));       // buttons do not always take focus under a finger
                        });
                    });
                }
            };

            /* ---------- the phone in the second spread ----------
               Three steps of the work's first scene, in the work's own words. It shares nothing with
               the rest of the page: what happens in it is counted nowhere. */
            const Phone = (() => {
                const phone = $("[data-phone]");
                if (!phone) { return { reset() {}, init() {} }; }
                const views = $$("[data-ph-view]", phone);
                const verdict = $("[data-ph-verdict]", phone);
                const why = $("[data-ph-why]", phone);
                const OUTCOME = {
                    hang: ["已挂断", "陌生来电一开口就要你操作。先挂断，再自己打开 App 核实。"],
                    risk: ["踩中陷阱", "你接受了“今晚自动扣费”这个前提，直接进入了对方的流程。"],
                    safe: ["稳妥", "真实平台的服务开通、关闭，都能在 App 里自己看到，不需要电话指导。"],
                    warn: ["险过", "工号可以编，来电号码能伪冒，他报的“官方电话”也可能是同伙。"]
                };

                const go = (name, moveFocus) => {
                    views.forEach((view) => {
                        const on = view.dataset.phView === name;
                        view.hidden = !on;
                        if (on && moveFocus) {
                            /* the keyboard and the screen reader continue where the change happened */
                            const first = $("button, [tabindex]", view);
                            if (first) { first.focus({ preventScroll: true }); }
                        }
                    });
                };

                phone.addEventListener("click", (event) => {
                    const button = event.target.closest("[data-ph]");
                    if (!button) { return; }
                    const act = button.dataset.ph;
                    if (act === "again") { go("ring", true); return; }
                    if (act === "take") { go("talk", true); return; }
                    const outcome = OUTCOME[act];
                    if (!outcome) { return; }
                    verdict.textContent = outcome[0];
                    why.textContent = outcome[1];
                    views.forEach((view) => { if (view.dataset.phView === "result") { view.dataset.kind = act; } });
                    go("result", true);
                });

                return { reset() { go("ring", false); }, init() {} };
            })();

            /* ---------- category views: native dialogs + the browser's own Back button ----------
               Opening a view pushes #view-<category> into history, so Back closes it and a shared
               link opens it. The browser traps focus, blocks the page behind and returns focus to
               the button that opened the view when it closes. */
            const Views = (() => {
                const dialogs = $$("dialog.view[data-view]");
                if (!dialogs.length) { return { init() {} }; }

                const order = dialogs.map((dialog) => dialog.dataset.view);
                const byKey = new Map(dialogs.map((dialog) => [dialog.dataset.view, dialog]));
                const timers = new Map();
                let active = null;

                const viewState = () => {
                    const state = history.state;
                    return state && byKey.has(state.ebiView) ? state.ebiView : null;
                };

                const syncTriggers = () => $$("[data-view-open]").forEach((button) => button.setAttribute("aria-expanded", String(Boolean(active) && button.dataset.viewOpen === active)));

                const shut = (dialog) => {
                    const timer = timers.get(dialog);
                    if (timer) { window.clearTimeout(timer); timers.delete(dialog); }
                    dialog.classList.remove("is-closing");
                    if (dialog.open) { dialog.close(); }
                };

                const hide = (key, instant) => {
                    const dialog = byKey.get(key);
                    active = null;
                    Lock.off();
                    syncTriggers();
                    if (instant || motionOff()) { shut(dialog); return; }
                    dialog.classList.add("is-closing");
                    const flying = Flight.out(dialog);             // the cover travels back to its card when there is one
                    timers.set(dialog, window.setTimeout(() => shut(dialog), flying ? 400 : 200));
                };

                const show = (key, push) => {
                    const dialog = byKey.get(key);
                    if (!dialog) { return; }
                    if (active) { hide(active, true); }                // switching straight from one category to another
                    active = key;
                    shut(dialog);
                    Lock.on();
                    dialog.showModal();
                    dialog.scrollTop = 0;
                    Flight.in(key);
                    const panel = $(".view-panel", dialog);
                    if (panel) { panel.scrollTop = 0; }
                    dialog.focus({ preventScroll: true });
                    if (push) { history.pushState({ ebiView: key }, "", "#" + dialog.id); }
                    Spy.pin("archive");
                    syncTriggers();
                };

                const dismiss = () => {
                    if (!active) { return; }
                    const ours = viewState() !== null;
                    hide(active, false);
                    Spy.unpin();
                    if (ours) { history.back(); }                       // popstate follows with a non-view state
                    else { history.replaceState(null, "", location.pathname + location.search); }
                };

                const step = (offset) => {
                    if (!active) { return; }
                    const key = order[(order.indexOf(active) + offset + order.length) % order.length];
                    show(key, false);
                    history.replaceState({ ebiView: key }, "", "#" + byKey.get(key).id);
                };

                window.addEventListener("popstate", () => {
                    const key = viewState();
                    if (key) { show(key, false); }
                    else if (active) { hide(active, false); Spy.unpin(); }
                });

                document.addEventListener("click", (event) => {
                    const opener = event.target.closest("[data-view-open]");
                    if (opener) {
                        const key = opener.dataset.viewOpen;
                        const dialog = byKey.get(key);
                        const title = dialog ? $(".view-title", dialog) : null;
                        Flight.remember(opener);
                        Route.sweep(title ? title.textContent.trim() : "", String(order.indexOf(key) + 1).padStart(2, "0"), () => show(key, true));
                        return;
                    }
                    if (event.target.closest("[data-view-close]")) { dismiss(); return; }
                    const mover = event.target.closest("[data-view-step]");
                    if (mover) { step(Number(mover.dataset.viewStep)); }
                });

                window.addEventListener("hashchange", () => {
                    const key = location.hash.startsWith("#view-") ? location.hash.slice(6) : "";
                    if (byKey.has(key)) { if (key !== active) { show(key, false); } }
                    else if (active && viewState() === null) { hide(active, false); Spy.unpin(); }
                });

                dialogs.forEach((dialog) => {
                    dialog.addEventListener("cancel", (event) => { event.preventDefault(); dismiss(); });   // Escape
                    dialog.addEventListener("close", () => {                                              // closed by the browser itself
                        if (active === dialog.dataset.view) { hide(dialog.dataset.view, true); Spy.unpin(); }
                    });
                });

                return {
                    init() {
                        const key = location.hash.startsWith("#view-") ? location.hash.slice(6) : "";
                        if (!byKey.has(key)) { return; }
                        history.replaceState(null, "", location.pathname + location.search);
                        show(key, true);
                    }
                };
            })();

            /* ---------- the personal card: turn over, copy, share, save ---------- */
            const Card = (() => {
                const card = $("[data-card]");
                if (!card) { return { init() {} }; }

                const url = card.dataset.url || location.href;
                const turns = $$("[data-card-flip]", card);

                /* a spring eases towards its target; the three below are tuned so that a turn takes about
                   1.3s and settles with about a degree of overshoot */
                class Spring {
                    constructor(stiffness, damping, gap, pace) {
                        this.k = stiffness;
                        this.d = damping;
                        this.gap = gap;                      // closer than this to its target it is considered settled
                        this.pace = pace;                    // and slower than this
                        this.value = 0;
                        this.target = 0;
                        this.speed = 0;
                    }
                    step(dt) {
                        this.speed += (this.k * (this.target - this.value) - this.d * this.speed) * dt;
                        this.value += this.speed * dt;
                        // the springs stop on a visible-nothing margin: a long creeping tail keeps the buttons on the
                        // back moving under the pointer, and a press that lands while they move can miss them
                        if (Math.abs(this.speed) < this.pace && Math.abs(this.target - this.value) < this.gap) {
                            this.value = this.target;
                            this.speed = 0;
                        }
                        return this.value !== this.target || this.speed !== 0;
                    }
                    snap() { this.value = this.target; this.speed = 0; }
                }

                const lean = new Spring(70, 15.5, 0.05, 0.2);      // tilt around the vertical axis
                const pitch = new Spring(70, 15.5, 0.05, 0.2);     // tilt around the horizontal axis
                const flip = new Spring(60, 12.5, 0.01, 0.05);     // 0 = front, 1 = back
                let flipped = false;
                let back = false;
                let frame = 0;
                let last = 0;
                let drag = null;
                let moved = 0;

                const paint = () => {
                    const degrees = flip.value * 180 + lean.value;
                    card._lift = ((card.matches(":hover") ? 16 : 0) - (card._lift || 0)) * 0.12 + (card._lift || 0);      // it lifts towards a resting pointer
                    card.style.transform = "translateZ(" + card._lift.toFixed(1) + "px) translateY(" + (-Math.sin(Math.PI * clamp(flip.value, 0, 1)) * 14).toFixed(1) + "px) rotateY(" + degrees.toFixed(3) + "deg) rotateX(" + (-pitch.value).toFixed(3) + "deg)";
                    if ((flip.value >= 0.5) !== back) {                     // the card has turned past its edge
                        back = !back;
                        if (back) { card.setAttribute("data-face", "back"); } else { card.removeAttribute("data-face"); }
                    }
                    const sweep = Math.sin(Math.PI * clamp(flip.value, 0, 1));
                    card.style.setProperty("--shine", (-26 + lean.value * 5.2 + sweep * 78).toFixed(2) + "%");
                    card.style.setProperty("--light", (0.14 + Math.abs(lean.value) * 0.012 + Math.abs(pitch.value) * 0.008 + sweep * 0.5).toFixed(3));
                };

                const tick = (now) => {
                    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
                    last = now;
                    // all three springs step every frame: "a || b || c" would skip the ones after a moving spring
                    const leanMoving = lean.step(dt);
                    const pitchMoving = pitch.step(dt);
                    const flipMoving = flip.step(dt);
                    paint();
                    frame = leanMoving || pitchMoving || flipMoving ? requestAnimationFrame(tick) : 0;
                };

                const settle = () => { lean.snap(); pitch.snap(); flip.snap(); paint(); };
                const wake = () => { if (motionOff()) { settle(); return; } if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
                const letGo = () => { lean.target = 0; pitch.target = 0; wake(); };

                const setFace = (to) => {
                    flipped = typeof to === "boolean" ? to : !flipped;
                    flip.target = flipped ? 1 : 0;
                    lean.target = 0;                           // the back is always handed over flat
                    pitch.target = 0;
                    card.classList.toggle("is-flipped", flipped);
                    turns.forEach((button) => button.setAttribute("aria-expanded", String(flipped)));
                    wake();
                };

                paint();

                turns.forEach((button) => button.addEventListener("click", () => setFace()));

                /* a press on the card itself (never on one of its controls) may turn it: a short press turns
                   it over, a long one tilts it and lets it spring back */
                card.addEventListener("pointerdown", (event) => {
                    if (event.pointerType === "mouse" && event.button !== 0) { return; }
                    if (event.target.closest("a, button")) { return; }
                    drag = { x: event.clientX, y: event.clientY, id: event.pointerId };
                    moved = 0;
                    card.classList.add("is-drag");
                    try { card.setPointerCapture(event.pointerId); } catch (error) { /* capture is a nicety */ }
                });

                card.addEventListener("pointermove", (event) => {
                    if (drag && event.pointerId === drag.id) {
                        const dx = event.clientX - drag.x;
                        const dy = event.clientY - drag.y;
                        moved = Math.max(moved, Math.hypot(dx, dy));
                        lean.target = flipped ? 0 : clamp(dx / 7, -11, 11);       // the back never tilts
                        pitch.target = flipped ? 0 : clamp(-dy / 8, -9, 9);
                    } else if (finePointer.matches && event.pointerType === "mouse" && !motionOff()) {
                        const box = card._box || (card._box = card.getBoundingClientRect());   // read once per visit
                        const across = (event.clientX - box.left) / box.width - 0.5;
                        const down = (event.clientY - box.top) / box.height - 0.5;
                        card.style.setProperty("--light", (0.14 + Math.abs(across) * 0.05 + Math.abs(down) * 0.04).toFixed(3));
                        /* the back holds still: its buttons must not drift away under a pointer that has stopped on them.
                           Only the light on its surface answers the pointer there. */
                        if (flipped) { return; }
                        lean.target = clamp(across * 10, -5, 5);
                        pitch.target = clamp(-(down * 8), -4, 4);
                    } else { return; }
                    wake();
                });

                card.addEventListener("pointerup", (event) => {
                    if (!drag || event.pointerId !== drag.id) { return; }
                    drag = null;
                    card.classList.remove("is-drag");
                    if (moved < 7) { setFace(); } else { letGo(); }
                });

                card.addEventListener("pointercancel", (event) => {
                    if (!drag || event.pointerId !== drag.id) { return; }
                    drag = null;
                    card.classList.remove("is-drag");
                    letGo();
                });

                card.addEventListener("pointerleave", () => { card._box = 0; if (!drag) { letGo(); } });
                window.addEventListener("scroll", () => { card._box = 0; }, { passive: true });
                window.addEventListener("resize", () => { card._box = 0; });

                /* the card is always handed over face up: turn it back once it has left the screen */
                if ("IntersectionObserver" in window) {
                    new IntersectionObserver((entries) => {
                        entries.forEach((entry) => { if (!entry.isIntersecting && flipped) { setFace(false); } });
                    }).observe(card);
                }

                const shareButton = $("[data-card-share]", card);
                const canShare = typeof navigator.share === "function";
                if (shareButton && !canShare) { shareButton.textContent = "复制链接"; }
                if (shareButton) {
                    shareButton.addEventListener("click", async () => {
                        const data = { title: document.title, text: "Ebi Personal Digital Archive：作品、影像，与值得留下的想法。", url };
                        if (canShare) {
                            try { await navigator.share(data); return; }
                            catch (error) { if (error && error.name === "AbortError") { return; } }   // dismissed: nothing to do
                        }
                        const ok = await copyText(url);
                        confirm(shareButton, ok ? "已复制" : "复制失败", ok ? "网址已复制" : "复制失败，请手动复制网址");
                    });
                }

                /* draws the front of the card at any width — the same geometry as the CSS */
                const drawFront = (width) => {
                    const height = Math.round(width / 1.586);
                    const u = width / 100;                     // one percent of the card's width
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const g = canvas.getContext("2d");
                    if (!g) { return null; }

                    const INK = "#1e1c16", PAPER = "#f8f4e9", SOFT = "#5d584c", OLIVE = "#4f5d4f", DEEP = "#2e3a31", SAGE = "#8c9a89", ORANGE = "#d2762b", CREAM = "#f3eee2";
                    const SANS = '-apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
                    const DISPLAY = '"Noto Serif SC", "NotoSerifSC-VF", "Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif';
                    const MONO = 'ui-monospace, "SF Mono", Consolas, "Roboto Mono", monospace';
                    const x = (cqw) => cqw * u;
                    const y = (cqh) => cqh / 100 * height;
                    const rounded = (px, py, w, h, r) => {
                        g.beginPath();
                        g.moveTo(px + r, py);
                        g.arcTo(px + w, py, px + w, py + h, r);
                        g.arcTo(px + w, py + h, px, py + h, r);
                        g.arcTo(px, py + h, px, py, r);
                        g.arcTo(px, py, px + w, py, r);
                        g.closePath();
                    };
                    const ring = (cx, cy, r) => { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); };

                    rounded(0, 0, width, height, u * 1.9);
                    g.fillStyle = PAPER;
                    g.fill();
                    g.save();
                    rounded(0, 0, width, height, u * 1.9);
                    g.clip();

                    g.fillStyle = "rgba(30, 28, 22, .17)";
                    for (let py = u * 1.5; py < height; py += u * 3) {
                        for (let px = u * 1.5; px < width; px += u * 3) { ring(px, py, u * .1); g.fill(); }
                    }

                    g.strokeStyle = "rgba(30, 28, 22, .22)";           // two fine arcs rise from the foot of the card
                    g.lineWidth = u * .3;
                    ring(x(78), height + u * 10, u * 60); g.stroke();
                    g.strokeStyle = "rgba(30, 28, 22, .12)";
                    ring(x(78), height + u * 10, u * 50); g.stroke();
                    g.fillStyle = ORANGE;                             // and the period rests on the outer one
                    ring(x(78), height - u * 50, u * 2.5); g.fill();

                    /* the wordmark, stroke for stroke as in the SVG (viewBox 262 x 122) */
                    const s = x(30) / 262;
                    g.save();
                    g.translate(x(6.4), y(11));
                    g.scale(s, s);
                    g.strokeStyle = INK;
                    g.lineWidth = 22;
                    g.lineCap = "butt";
                    ["M11 18V118", "M0 29H66", "M0 68H54", "M0 107H66", "M97 8V118", "M204 42V118"].forEach((d) => g.stroke(new Path2D(d)));
                    g.beginPath(); g.arc(135, 80, 27, 0, Math.PI * 2); g.stroke();
                    g.fillStyle = INK;
                    g.beginPath(); g.arc(204, 16, 12, 0, Math.PI * 2); g.fill();
                    g.fillStyle = ORANGE;
                    g.beginPath(); g.arc(247, 105, 13, 0, Math.PI * 2); g.fill();
                    g.restore();

                    g.textAlign = "left";
                    g.textBaseline = "alphabetic";
                    g.fillStyle = SOFT;
                    const role = Math.max(12, 2.9 * u);                    // same floors as the CSS
                    g.font = "600 " + role + "px " + SANS;
                    g.fillText("Personal Digital Archive", x(6.4), y(36.5) + role * 1.05);

                    g.fillStyle = INK;
                    const line = Math.min(Math.max(19, 6.2 * u), 40);
                    g.font = "900 " + line + "px " + DISPLAY;
                    g.fillText("新闻 · 数据可视化", x(6.4), y(44.5) + line * 1.1);
                    g.fillText("交互叙事", x(6.4), y(44.5) + line * 1.1 + line * 1.5);

                    g.fillStyle = INK;
                    g.fillRect(0, height - y(13), width, y(13));
                    g.fillStyle = CREAM;
                    g.textBaseline = "middle";
                    g.font = "500 " + Math.max(11, 2.5 * u) + "px " + MONO;
                    g.fillText("asss-iris.github.io/personal-digital-archive", x(6.4), height - y(6.5));

                    g.restore();
                    return canvas;
                };

                const exportButton = $("[data-card-export]", card);
                if (exportButton && typeof document.createElement("canvas").getContext === "function") {
                    exportButton.hidden = false;
                    exportButton.addEventListener("click", () => {
                        const canvas = drawFront(1712);
                        if (!canvas) { return; }
                        canvas.toBlob((blob) => {
                            if (!blob) { return; }
                            const href = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = href;
                            link.download = "ebi-card.png";
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            window.setTimeout(() => URL.revokeObjectURL(href), 4000);
                        }, "image/png");
                        confirm(exportButton, "已保存", "名片图片已开始下载");
                    });
                }

                return { drawFront };
            })();

            /* ---------- phone navigation sheet ---------- */
            const Menu = (() => {
                const button = $("[data-menu-toggle]");
                const menu = $("#site-menu");
                if (!button || !menu) { return { init() {} }; }

                button.addEventListener("click", () => {
                    if (menu.open) { menu.close(); return; }
                    menu.showModal();
                    button.setAttribute("aria-expanded", "true");
                    Lock.on();
                });

                /* choosing a destination closes the sheet; the link then scrolls as usual */
                menu.addEventListener("click", (event) => {
                    const link = event.target.closest("a");
                    if (link && link.getAttribute("href").charAt(0) === "#") { menu.close(); }
                });

                menu.addEventListener("close", () => {
                    button.setAttribute("aria-expanded", "false");
                    Lock.off();
                });

                const wide = window.matchMedia("(min-width: 861px)");
                const onChange = () => { if (wide.matches && menu.open) { menu.close(); } };
                if (wide.addEventListener) { wide.addEventListener("change", onChange); }
                else if (wide.addListener) { wide.addListener(onChange); }

                return { init() {} };
            })();

            /* ---------- motion: one place that tells every moving part when circumstances change ----------
               A part registers a callback and is told when the tab is hidden or shown again, when the
               visitor switches motion off or on, and when the system preference changes. */
            const Motion = (() => {
                const listeners = [];
                const fire = () => listeners.forEach((fn) => fn());
                const later = () => window.setTimeout(fire, 0);            // after Prefs has written the new state
                return {
                    on(fn) { listeners.push(fn); },
                    init() {
                        document.addEventListener("visibilitychange", fire);
                        document.addEventListener("click", (event) => { if (event.target.closest("[data-motion-btn]")) { later(); } });
                        listen(reduce, later);
                    }
                };
            })();

            /* a part that has scrolled out of sight does not keep its CSS loops running */
            (() => {
                if (!("IntersectionObserver" in window)) { return; }
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => entry.target.classList.toggle("is-offscreen", !entry.isIntersecting));
                });
                $$(".hero, .about-card, .phone").forEach((part) => observer.observe(part));
            })();

            /* ---------- the index band: one copy of the line, drifting slowly while nobody is reading it ---------- */
            const Strip = (() => {
                const nav = $(".indexline");
                const track = $("[data-strip]", nav);
                if (!nav || !track) { return { init() {} }; }
                let frame = 0;

                /* the band drifts only when the line is wider than the window, only for a mouse, only with motion on */
                const fit = () => {
                    frame = 0;
                    track.classList.add("is-wide");                 // measured at full length, scope text included
                    const over = track.scrollWidth - nav.clientWidth;
                    const run = over > 40 && finePointer.matches && !motionOff();
                    track.classList.toggle("is-wide", run);
                    if (run) {
                        track.style.setProperty("--strip-x", over + "px");
                        track.style.setProperty("--strip", Math.max(14, over / 24).toFixed(1) + "s");
                    }
                };
                const ask = () => { if (!frame) { frame = requestAnimationFrame(fit); } };

                return {
                    init() {
                        ask();
                        window.addEventListener("resize", ask);
                        nav.addEventListener("pointerenter", () => track.classList.add("is-paused"));
                        nav.addEventListener("pointerleave", () => track.classList.remove("is-paused"));
                        nav.addEventListener("focusin", () => track.classList.add("is-paused"));
                        nav.addEventListener("focusout", (event) => { if (!nav.contains(event.relatedTarget)) { track.classList.remove("is-paused"); } });
                        if ("IntersectionObserver" in window) {
                            new IntersectionObserver((entries) => track.classList.toggle("is-away", !entries[0].isIntersecting)).observe(nav);
                        }
                        Motion.on(ask);
                        Motion.on(() => track.classList.toggle("is-hidden", document.hidden));
                    }
                };
            })();

/* ---------- a category card opens into its view: the cover travels from the card to the stage,
               and travels back when the view closes. Without a card to start from (a shared link, the
               previous/next buttons) the view simply fades in as before. ---------- */
            const Flight = (() => {
                let last = null;
                const coverOf = (dialog) => $(".view-cover, .view-plate", dialog);
                const source = (key) => { const trigger = $('.cats [data-view-open="' + key + '"]'); return trigger ? $(".cat-media", trigger) : null; };
                const flight = (cover, from, to) => "translate(" + (from.left - to.left).toFixed(1) + "px, " + (from.top - to.top).toFixed(1) + "px) scale(" + (from.width / to.width).toFixed(4) + ")";
                $$("dialog.view[data-view]").forEach((dialog) => {
                    dialog.addEventListener("close", () => {
                        dialog.classList.remove("is-flight", "is-landing");
                        const cover = coverOf(dialog);
                        if (cover) { cover.style.cssText = ""; }
                    });
                });
                return {
                    remember(trigger) {
                        const card = trigger.closest(".cat");
                        const media = card ? $(".cat-media", card) : null;
                        last = media ? { key: trigger.dataset.viewOpen, rect: media.getBoundingClientRect(), at: Date.now() } : null;
                    },
                    in(key) {
                        const dialog = $('dialog.view[data-view="' + key + '"]');
                        const cover = dialog && coverOf(dialog);
                        if (!cover || !last || last.key !== key || Date.now() - last.at > 1600 || motionOff()) { last = null; return; }
                        const from = last.rect;
                        last = null;
                        dialog.classList.add("is-flight");               // the view stands still and clear while its cover is in the air
                        cover.style.transformOrigin = "0 0";
                        cover.style.transition = "none";
                        cover.style.transform = flight(cover, from, cover.getBoundingClientRect());
                        requestAnimationFrame(() => requestAnimationFrame(() => {
                            cover.style.transition = "transform .42s var(--ease-io)";
                            cover.style.transform = "none";
                            dialog.classList.add("is-landing");         // and the paper arrives under it
                        }));
                    },
                    out(dialog) {
                        const cover = coverOf(dialog);
                        const media = source(dialog.dataset.view);
                        if (!cover || !media || motionOff()) { return false; }
                        const from = media.getBoundingClientRect();
                        if (from.bottom < 0 || from.top > window.innerHeight) { return false; }
                        dialog.classList.add("is-flight");
                        cover.style.transformOrigin = "0 0";
                        cover.style.transition = "transform .36s var(--ease-io)";
                        cover.style.transform = flight(cover, from, cover.getBoundingClientRect());
                        return true;
                    }
                };
            })();

            /* ---------- work details: the long story of a work, in the same kind of view as a category ---------- */
            const Details = (() => {
                const dialogs = $$("dialog.detail");
                if (!dialogs.length) { return { init() {} }; }
                let active = null;
                const ours = () => Boolean(history.state && history.state.ebiDetail);
                const shut = () => {
                    if (!active) { return; }
                    const dialog = active;
                    active = null;
                    Lock.off();
                    dialog.close();
                };
                const open = (id, push) => {
                    const dialog = dialogs.find((item) => item.dataset.detail === id);
                    if (!dialog) { return; }
                    shut();
                    active = dialog;
                    Lock.on();
                    dialog.showModal();
                    const panel = $(".view-panel", dialog);
                    if (panel) { panel.scrollTop = 0; }
                    dialog.focus({ preventScroll: true });
                    if (push) { history.pushState({ ebiDetail: id }, "", "#" + dialog.id); }
                };
                const dismiss = () => { const owned = ours(); shut(); if (owned) { history.back(); } };
                document.addEventListener("click", (event) => {
                    const opener = event.target.closest("[data-detail-open]");
                    if (opener) { open(opener.dataset.detailOpen, true); return; }
                    if (event.target.closest("[data-detail-close]")) { dismiss(); }
                });
                window.addEventListener("popstate", () => { if (!ours()) { shut(); } });
                dialogs.forEach((dialog) => dialog.addEventListener("cancel", (event) => { event.preventDefault(); dismiss(); }));
                return {
                    init() {
                        const id = location.hash.startsWith("#detail-") ? location.hash.slice(8) : "";
                        if (!dialogs.some((dialog) => dialog.dataset.detail === id)) { return; }
                        history.replaceState(null, "", location.pathname + location.search);
                        open(id, true);
                    }
                };
            })();

            /* ---------- about: three subjects, one open at a time ---------- */
            const Facts = {
                init() {
                    const items = $$(".about-facts .fact");
                    const set = (item, open) => {
                        item.classList.toggle("is-open", open);
                        $(".fact-q", item).setAttribute("aria-expanded", String(open));
                        $(".fact-a", item).hidden = !open;
                    };
                    items.forEach((item) => $(".fact-q", item).addEventListener("click", () => {
                        const open = !item.classList.contains("is-open");
                        items.forEach((other) => set(other, false));
                        set(item, open);
                    }));
                    items.forEach((item) => set(item, false));
                }
            };

            /* ---------- contact: three icons; the details come out on hover, on focus, or on a tap ---------- */
            const Contact = (() => {
                const items = $$(".contact");
                const qr = $("#wechat-qr");
                const touch = window.matchMedia("(hover: none)");
                const shut = () => items.forEach((item) => {
                    item.classList.remove("is-open");
                    const icon = $(".contact-icon", item);
                    if (icon) { icon.setAttribute("aria-expanded", "false"); }
                });
                document.addEventListener("keydown", (event) => { if (event.key === "Escape") { shut(); } });
                document.addEventListener("click", (event) => {
                    const inside = event.target.closest(".contact");
                    if (!inside) { shut(); return; }
                    const icon = event.target.closest("[data-contact]");
                    /* on a touch screen the first tap brings the panel out; the second tap follows the link */
                    if (icon && touch.matches && !inside.classList.contains("is-open")) {
                        event.preventDefault();
                        event.stopImmediatePropagation();
                        shut();
                        inside.classList.add("is-open");
                        icon.setAttribute("aria-expanded", "true");
                    }
                });
                if (qr) {
                    document.addEventListener("click", (event) => {
                        if (event.target.closest("[data-qr]")) { event.preventDefault(); shut(); qr.showModal(); Lock.on(); }
                        else if (event.target.closest("[data-qr-open]")) { shut(); qr.showModal(); Lock.on(); }
                        else if (event.target.closest("[data-qr-close]")) { qr.close(); }
                    });
                    qr.addEventListener("click", (event) => { if (event.target === qr) { qr.close(); } });
                    qr.addEventListener("close", () => Lock.off());
                }
                return { init() {} };
            })();

            /* ---------- lifecycle ---------- */
            const init = () => {
                Prefs.init();
                Intro.init();
                Today.init();
                Spy.init();
                Reveal.init();
                Route.init();
                Cue.init();
                Lens.init();
                Dot.init();
                Works.init();
                Previews.init();
                Annotate.init();
                Phone.init();
                Views.init();
                Details.init();
                Menu.init();
                Copy.init();
                Strip.init();
                Facts.init();
                Contact.init();
                Motion.init();
            };

            if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
            else { init(); }
        })();
