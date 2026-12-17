        /* ==================================================================
           Ebi. personal site demo — behaviour layer.
           All content lives in the HTML above; everything here only enhances:
           navigation wipe, scroll-spy, hero poster preview, cursor lens,
           stage readout, column overlays, the badge (springs + PNG export),
           contact placeholders, clock, theme & motion toggles, reveals.
           ================================================================== */
        (function () {
            "use strict";

            const $ = (selector, scope) => (scope || document).querySelector(selector);
            const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));
            const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
            const pad = (value, width) => {
                let text = String(Math.abs(value));
                while (text.length < width) { text = "0" + text; }
                return (value < 0 ? "-" : "") + text;
            };

            const root = document.documentElement;
            const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
            const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
            const motionOff = () => root.dataset.motion === "off" || reduceMQ.matches;

            const store = {
                get(key) { try { return localStorage.getItem(key); } catch (error) { return null; } },
                set(key, value) { try { localStorage.setItem(key, value); } catch (error) { /* private mode: keep in memory only */ } }
            };

            /* ---------- theme & motion toggles ---------- */
            const Toggles = (() => {
                const themeButtons = $$("[data-theme-btn]");
                const motionButtons = $$("[data-motion-btn]");
                const meta = $('meta[name="theme-color"]');

                const paint = () => {
                    const theme = root.dataset.theme === "night" ? "night" : "day";
                    const off = root.dataset.motion === "off";
                    themeButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.themeBtn === theme)));
                    motionButtons.forEach((button) => button.setAttribute("aria-pressed", String((button.dataset.motionBtn === "off") === off)));
                    if (meta) { meta.setAttribute("content", theme === "night" ? "#1b1913" : "#efeadd"); }
                };

                const init = () => {
                    themeButtons.forEach((button) => button.addEventListener("click", () => {
                        root.dataset.theme = button.dataset.themeBtn;
                        store.set("ebi-theme", button.dataset.themeBtn);
                        paint();
                    }));
                    motionButtons.forEach((button) => button.addEventListener("click", () => {
                        if (button.dataset.motionBtn === "off") { root.dataset.motion = "off"; } else { delete root.dataset.motion; }
                        store.set("ebi-motion", button.dataset.motionBtn);
                        Reveal.showAll();
                        paint();
                    }));
                    paint();
                };

                return { init };
            })();

            /* ---------- clock ---------- */
            const Clock = (() => {
                const element = $("[data-clock]");
                const cardTime = $("[data-clock2]");
                const tick = () => {
                    const now = new Date();
                    const text = pad(now.getHours(), 2) + ":" + pad(now.getMinutes(), 2) + ":" + pad(now.getSeconds(), 2);
                    if (element) { element.textContent = text; }
                    if (cardTime) { cardTime.textContent = text; }
                };
                return {
                    init() {
                        if (!element && !cardTime) { return; }
                        tick();
                        window.setInterval(tick, 1000);
                    }
                };
            })();

            /* ---------- reveals ---------- */
            const Reveal = (() => {
                const items = $$(".reveal, .reveal-rise");
                const show = (element) => element.classList.add("is-in");
                return {
                    showAll() { items.forEach(show); },
                    init() {
                        if (motionOff() || !("IntersectionObserver" in window)) { items.forEach(show); return; }
                        const observer = new IntersectionObserver((entries) => {
                            entries.forEach((entry) => {
                                if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
                            });
                        }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
                        items.forEach((element) => observer.observe(element));
                    }
                };
            })();

            /* ---------- route wipe: one ink band for every jump and every overlay ---------- */
            const Route = (() => {
                const band = $(".wipe");
                const meta = {
                    home: ["00", "首页", "Home"],
                    works: ["01", "精选作品", "Selected works"],
                    columns: ["02", "作品展示", "Works display"],
                    about: ["03", "关于我", "About"],
                    contact: ["04", "保持联系", "Contact"]
                };
                let midwayTimer = 0;
                let endTimer = 0;

                const sweep = (info, midway) => {
                    if (!band || motionOff()) { midway(); return; }
                    const parts = Array.isArray(info) ? info : (meta[info] || []);
                    $(".wipe-num", band).textContent = parts[0] || "";
                    $(".wipe-zh", band).textContent = parts[1] || "";
                    $(".wipe-en", band).textContent = parts[2] || "";
                    window.clearTimeout(midwayTimer);
                    window.clearTimeout(endTimer);
                    band.classList.remove("is-running");
                    void band.offsetWidth;
                    band.classList.add("is-running");
                    midwayTimer = window.setTimeout(midway, 400);
                    endTimer = window.setTimeout(() => band.classList.remove("is-running"), 900);
                };

                const jump = (target) => window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY, behavior: "instant" });

                const go = (id) => {
                    const target = document.getElementById(id);
                    if (!target) { return; }
                    sweep(id, () => jump(target));
                    history.replaceState(null, "", "#" + id);
                };

                return {
                    sweep,
                    init() {
                        $$("a[data-route]").forEach((link) => link.addEventListener("click", (event) => {
                            const href = link.getAttribute("href") || "";
                            if (href.charAt(0) !== "#") { return; }
                            event.preventDefault();
                            go(href.slice(1));
                        }));
                    }
                };
            })();

            /* ---------- scroll-spy ---------- */
            const Spy = (() => {
                const links = $$("[data-spy-link]");
                const set = (id) => links.forEach((link) => link.classList.toggle("is-active", link.dataset.spyLink === id));
                return {
                    init() {
                        if (!("IntersectionObserver" in window)) { return; }
                        const observer = new IntersectionObserver((entries) => {
                            entries.forEach((entry) => { if (entry.isIntersecting) { set(entry.target.id); } });
                        }, { rootMargin: "-45% 0px -50% 0px" });
                        $$("section[data-spy]").forEach((section) => observer.observe(section));
                    }
                };
            })();

            /* ---------- today: greeting, date and day number, from the visitor's clock ---------- */
            const Today = (() => {
                const greet = $("[data-greet]");
                const date = $("[data-date]");
                const day = $("[data-day]");
                const full = $("[data-fulldate]");
                const doy = $("[data-doy]");
                const WEEK = ["日", "一", "二", "三", "四", "五", "六"];
                const paint = () => {
                    const now = new Date();
                    const hour = now.getHours();
                    if (greet) { greet.textContent = (hour < 5 ? "夜深了" : hour < 11 ? "早上好" : hour < 13 ? "中午好" : hour < 18 ? "下午好" : "晚上好") + "，欢迎来到我的个人网站"; }
                    const year = now.getFullYear();
                    const month = now.getMonth() + 1;
                    const dayOfMonth = now.getDate();
                    const week = "星期" + WEEK[now.getDay()];
                    if (date) { date.textContent = year + "-" + pad(month, 2) + "-" + pad(dayOfMonth, 2) + " · " + week; }
                    if (day) { day.textContent = dayOfMonth; }
                    if (full) { full.innerHTML = year + " / " + month + "月<br>" + week; }
                    if (doy) { doy.textContent = Math.floor((now - new Date(year, 0, 1)) / 864e5) + 1; }
                };
                return { init: paint };
            })();

            /* ---------- the rolling wall: duplicate the set once, then let it drift ---------- */
            const Roller = (() => {
                return {
                    init() {
                        const track = $(".col-track");
                        if (!track || motionOff()) { return; }
                        [...track.children].forEach((card) => {
                            const clone = card.cloneNode(true);
                            clone.classList.add("is-clone");
                            clone.setAttribute("aria-hidden", "true");
                            clone.setAttribute("tabindex", "-1");
                            track.appendChild(clone);
                        });
                        track.classList.add("is-rolling");
                    }
                };
            })();

            /* ---------- the cursor lens ---------- */


            const Lens = (() => {
                const hero = $(".hero");
                const lens = $(".lens");
                let targetX = -999;
                let targetY = -999;
                let x = -999;
                let y = -999;
                let frame = 0;
                let inside = false;

                const enabled = () => finePointer.matches && !motionOff();

                const tick = () => {
                    x += (targetX - x) * 0.16;
                    y += (targetY - y) * 0.16;
                    hero.style.setProperty("--mx", x.toFixed(1) + "px");
                    hero.style.setProperty("--my", y.toFixed(1) + "px");
                    const moving = inside || Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5;
                    frame = moving ? requestAnimationFrame(tick) : 0;
                };

                const wake = () => { if (!frame) { frame = requestAnimationFrame(tick); } };

                return {
                    init() {
                        if (!hero || !lens) { return; }
                        hero.addEventListener("pointerenter", (event) => {
                            if (!enabled() || event.pointerType !== "mouse") { return; }
                            const box = hero.getBoundingClientRect();
                            targetX = x = event.clientX - box.left;
                            targetY = y = event.clientY - box.top;
                            inside = true;
                            hero.classList.add("is-pointing");
                            wake();
                        });
                        hero.addEventListener("pointermove", (event) => {
                            if (!enabled() || event.pointerType !== "mouse") { return; }
                            const box = hero.getBoundingClientRect();
                            targetX = event.clientX - box.left;
                            targetY = event.clientY - box.top;
                            if (!inside) { inside = true; hero.classList.add("is-pointing"); }
                            wake();
                        });
                        hero.addEventListener("pointerover", (event) => hero.classList.toggle("is-retract", Boolean(event.target.closest("a, button"))));
                        hero.addEventListener("pointerleave", () => {
                            inside = false;
                            hero.classList.remove("is-pointing", "is-retract");
                        });
                    }
                };
            })();

            /* ---------- live readout on the works stage ---------- */
            const Scope = (() => {
                const stage = $("[data-scope]");
                const readX = $("[data-read-x]");
                const readY = $("[data-read-y]");
                const home = [0.72, 0.36];
                let target = home.slice();
                let value = home.slice();
                let frame = 0;

                const paint = () => {
                    stage.style.setProperty("--px", value[0].toFixed(4));
                    stage.style.setProperty("--py", value[1].toFixed(4));
                    readX.textContent = "X " + pad(Math.round(value[0] * 1000), 4);
                    readY.textContent = "Y " + pad(Math.round((1 - value[1]) * 1000), 4);
                };

                const tick = () => {
                    value[0] += (target[0] - value[0]) * 0.14;
                    value[1] += (target[1] - value[1]) * 0.14;
                    paint();
                    const moving = Math.abs(target[0] - value[0]) > 0.0008 || Math.abs(target[1] - value[1]) > 0.0008;
                    frame = moving ? requestAnimationFrame(tick) : 0;
                };

                const wake = () => { if (!frame) { frame = requestAnimationFrame(tick); } };

                return {
                    init() {
                        if (!stage || !readX || !readY) { return; }
                        paint();
                        stage.addEventListener("pointermove", (event) => {
                            if (motionOff()) { return; }
                            const box = stage.getBoundingClientRect();
                            target = [clamp((event.clientX - box.left) / box.width, 0.06, 0.94), clamp((event.clientY - box.top) / box.height, 0.1, 0.9)];
                            wake();
                        });
                        stage.addEventListener("pointerleave", () => { target = home.slice(); wake(); });
                    }
                };
            })();

            /* ---------- column overlays ---------- */
            const Views = (() => {
                const views = new Map($$(".view").map((view) => [view.id.replace("view-", ""), view]));
                let current = null;
                let opener = null;

                const lock = (on) => root.classList.toggle("is-locked", on);

                const hide = (view) => {
                    view.hidden = true;
                    view.classList.remove("is-open", "is-closing");
                    const panel = $(".view-panel", view);
                    if (panel) { panel.scrollTop = 0; }
                };

                const open = (key, trigger) => {
                    const view = views.get(key);
                    if (!view || current === view) { return; }
                    const label = trigger ? [trigger.dataset.idx || "", trigger.dataset.name || view.id.replace("view-", ""), ""] : ["", "", ""];
                    if (trigger) { label[2] = "Column / " + (label[0] || "00"); }
                    opener = trigger || null;

                    const reveal = () => {
                        if (current) { hide(current); }
                        current = view;
                        view.hidden = false;
                        view.classList.remove("is-closing");
                        void view.offsetWidth;
                        view.classList.add("is-open");
                        lock(true);
                        const close = $(".view-close", view);
                        if (close) { close.focus({ preventScroll: true }); }
                    };

                    Route.sweep(label, reveal);
                };

                const close = () => {
                    if (!current) { return; }
                    const view = current;
                    current = null;
                    const done = () => {
                        hide(view);
                        lock(false);
                        if (opener && document.contains(opener)) { opener.focus({ preventScroll: true }); }
                        opener = null;
                    };
                    if (motionOff()) { done(); return; }
                    view.classList.add("is-closing");
                    window.setTimeout(done, 250);
                };

                const onKey = (event) => {
                    if (!current) { return; }
                    if (event.key === "Escape") { event.preventDefault(); close(); return; }
                    if (event.key !== "Tab") { return; }
                    const focusable = $$("a[href], button:not([disabled])", current).filter((element) => element.offsetParent !== null);
                    if (!focusable.length) { return; }
                    const first = focusable[0];
                    const last = focusable[focusable.length - 1];
                    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
                    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
                };

                return {
                    open,
                    close,
                    init() {
                        document.addEventListener("click", (event) => {
                            const trigger = event.target.closest("[data-open]");
                            if (trigger) { event.preventDefault(); open(trigger.dataset.open, trigger); return; }
                            if (event.target.closest("[data-close]")) { close(); }
                        });
                        document.addEventListener("keydown", onKey);
                    }
                };
            })();

            /* ---------- the badge: spring tilt, flip, gloss, hologram, PNG export ---------- */
            const Badge = (() => {
                const card = $("#badge");
                if (!card) { return { init() {} }; }

                class Spring {
                    constructor(stiffness, damping) {
                        this.k = stiffness;
                        this.d = damping;
                        this.value = 0;
                        this.target = 0;
                        this.speed = 0;
                    }
                    step(dt) {
                        this.speed += (this.k * (this.target - this.value) - this.d * this.speed) * dt;
                        this.value += this.speed * dt;
                        if (Math.abs(this.speed) < 0.002 && Math.abs(this.target - this.value) < 0.002) {
                            this.value = this.target;
                            this.speed = 0;
                        }
                        return this.value !== this.target || this.speed !== 0;
                    }
                    snap() { this.value = this.target; this.speed = 0; }
                }

                /* tuned so a flip settles in ~1.3s with about 1deg of overshoot */
                const lean = new Spring(70, 15.5);
                const pitch = new Spring(70, 15.5);
                const flip = new Spring(60, 12.5);
                let flipped = false;
                let frame = 0;
                let last = 0;
                let drag = null;
                let moved = 0;

                const paint = () => {
                    const degrees = flip.value * 180 + lean.value;
                    card.style.transform = "rotateY(" + degrees.toFixed(3) + "deg) rotateX(" + (-pitch.value).toFixed(3) + "deg)";
                    const sweep = Math.sin(Math.PI * clamp(flip.value, 0, 1));
                    card.style.setProperty("--shine", (-26 + lean.value * 5.2 + sweep * 78).toFixed(2) + "%");
                    card.style.setProperty("--light", (0.14 + Math.abs(lean.value) * 0.012 + Math.abs(pitch.value) * 0.008 + sweep * 0.5).toFixed(3));
                    card.style.setProperty("--glint", (15 + lean.value * 7 - pitch.value * 5 + flip.value * 120).toFixed(1) + "deg");
                };

                const tick = (now) => {
                    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
                    last = now;
                    const leanMoving = lean.step(dt);
                    const pitchMoving = pitch.step(dt);
                    const flipMoving = flip.step(dt);
                    paint();
                    frame = (leanMoving || pitchMoving || flipMoving) ? requestAnimationFrame(tick) : 0;
                };

                const settle = () => { lean.snap(); pitch.snap(); flip.snap(); paint(); };
                const wake = () => { if (motionOff()) { settle(); return; } if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

                const face = (to) => {
                    flipped = typeof to === "boolean" ? to : !flipped;
                    flip.target = flipped ? 1 : 0;
                    card.setAttribute("aria-pressed", String(flipped));
                    wake();
                };

                const release = () => {
                    if (!drag) { return; }
                    drag = null;
                    card.classList.remove("is-drag");
                    lean.target = 0;
                    pitch.target = 0;
                    if (moved < 7) { face(); } else { wake(); }
                };

                /* draws the front of the card at any width — same geometry as the CSS */
                const drawFront = (width) => {
                    const height = Math.round(width / 1.586);
                    const u = width / 100;
                    const q = (value) => value * u;
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const g = canvas.getContext("2d");
                    if (!g) { return null; }

                    const INK = "#1e1c16", SOFT = "#6f6a5d", ORANGE = "#c9772e", OLIVE = "#4d594d";
                    const hair = Math.max(1, q(0.14));
                    const rounded = (x, y, w, h, r) => {
                        g.beginPath();
                        g.moveTo(x + r, y);
                        g.arcTo(x + w, y, x + w, y + h, r);
                        g.arcTo(x + w, y + h, x, y + h, r);
                        g.arcTo(x, y + h, x, y, r);
                        g.arcTo(x, y, x + w, y, r);
                        g.closePath();
                    };

                    rounded(0, 0, width, height, q(3.2));
                    const laminate = g.createLinearGradient(0, 0, width, height);
                    laminate.addColorStop(0, "#fbf8ef");
                    laminate.addColorStop(0.34, "#efeadd");
                    laminate.addColorStop(0.6, "#f8f4e9");
                    laminate.addColorStop(0.8, "#ebe5d6");
                    laminate.addColorStop(1, "#f8f4e9");
                    g.fillStyle = laminate;
                    g.fill();
                    g.save();
                    rounded(0, 0, width, height, q(3.2));
                    g.clip();

                    g.textAlign = "left";
                    g.textBaseline = "alphabetic";

                    /* brand + number */
                    g.fillStyle = INK;
                    g.font = "800 " + q(4.9) + 'px "DM Sans", "Noto Sans SC", sans-serif';
                    const brandWidth = g.measureText("Ebi").width;
                    g.fillText("Ebi", q(5.4), q(8.1));
                    g.fillStyle = ORANGE;
                    g.fillText(".", q(5.4) + brandWidth, q(8.1));
                    g.fillStyle = SOFT;
                    g.font = "500 " + q(1.35) + 'px "DM Mono", "Noto Sans SC", monospace';
                    g.fillText("PERSONAL SITE · 2026", q(5.4), q(10.9));
                    g.textAlign = "right";
                    g.fillStyle = INK;
                    g.font = "500 " + q(1.65) + 'px "DM Mono", "Noto Sans SC", monospace';
                    g.fillText("NO. 001 / PERSONAL", width - q(5.4), q(6.9));
                    g.fillRect(q(5.4), q(13.4), width - q(10.8), hair);

                    /* picture plate */
                    const px = q(5.4), py = q(16.2), pw = q(26.5), ph = q(25);
                    g.fillStyle = "#e4decf";
                    g.fillRect(px, py, pw, ph);
                    g.fillStyle = "rgba(30, 28, 22, .32)";
                    for (let yy = py + q(1.2); yy < py + ph; yy += q(2.4)) {
                        for (let xx = px + q(1.2); xx < px + pw; xx += q(2.4)) {
                            g.beginPath(); g.arc(xx, yy, q(0.07), 0, Math.PI * 2); g.fill();
                        }
                    }
                    g.fillStyle = ORANGE;
                    g.beginPath(); g.arc(px + pw * 0.65, py + ph * 0.37, pw * 0.25, 0, Math.PI * 2); g.fill();
                    g.fillStyle = OLIVE;
                    g.beginPath();
                    g.moveTo(px + pw * 0.13, py + ph);
                    g.lineTo(px + pw * 0.13, py + ph * 0.75);
                    g.arc(px + pw * 0.42, py + ph * 0.75, pw * 0.29, Math.PI, 0);
                    g.lineTo(px + pw * 0.71, py + ph);
                    g.closePath(); g.fill();
                    g.fillStyle = INK;
                    g.fillRect(px + pw * 0.85, py + ph * 0.3, pw * 0.06, ph * 0.48);
                    g.strokeStyle = "rgba(30, 28, 22, .35)";
                    g.lineWidth = hair;
                    g.strokeRect(px, py, pw, ph);

                    /* name + caption */
                    g.textAlign = "left";
                    g.fillStyle = INK;
                    g.font = "900 " + q(9.4) + 'px "Noto Serif SC", serif';
                    g.fillText("EBI.", q(36.5), q(27.4));
                    g.fillStyle = SOFT;
                    g.font = "500 " + q(1.6) + 'px "DM Mono", "Noto Sans SC", monospace';
                    g.fillText("个人证件 / PERSONAL BADGE", q(36.8), q(32.6));

                    /* fields */
                    const fields = [["姓名", "EBI."], ["编号", "001"], ["栏目", "05"], ["状态", "在线"]];
                    const fieldWidth = (width - q(10.8) - q(7.2)) / 4;
                    const fieldTop = q(44.6);
                    fields.forEach((field, index) => {
                        const x = q(5.4) + index * (fieldWidth + q(2.4));
                        g.fillStyle = "rgba(30, 28, 22, .4)";
                        g.fillRect(x, fieldTop, fieldWidth, hair);
                        g.fillStyle = SOFT;
                        g.font = "500 " + q(1.35) + 'px "DM Mono", "Noto Sans SC", monospace';
                        g.fillText(field[0], x, fieldTop + q(2.5));
                        g.fillStyle = INK;
                        g.font = "700 " + q(2.15) + 'px "DM Sans", "Noto Sans SC", sans-serif';
                        g.fillText(field[1], x, fieldTop + q(5.9));
                    });

                    /* code bar */
                    const barHeight = q(7.3);
                    g.fillStyle = INK;
                    g.fillRect(0, height - barHeight, width, barHeight);
                    g.fillStyle = "#f3eee2";
                    let barX = q(5.4);
                    [3, 1, 2, 1, 4, 1, 1, 2, 3, 1, 2, 4, 1, 1, 3, 2, 1, 4, 1, 2, 2, 1, 3, 1, 1, 4, 2, 1, 3, 1, 2, 1].forEach((bar, index) => {
                        if (index % 2 === 0) { g.fillRect(barX, height - barHeight * 0.72, bar * q(0.14), barHeight * 0.44); }
                        barX += (bar + 1) * q(0.14);
                    });
                    g.textAlign = "right";
                    g.font = "500 " + q(1.45) + 'px "DM Mono", monospace';
                    g.fillText("ISSUED 2026 · VALID", width - q(5.4), height - barHeight * 0.4);

                    /* holographic seal */
                    const sealRadius = q(4.9);
                    const sx = q(24.2) + sealRadius;
                    const sy = q(33.5) + sealRadius;
                    g.save();
                    g.translate(sx, sy);
                    g.rotate(9 * Math.PI / 180);
                    const cut = 0.09;
                    g.beginPath();
                    [[cut, 0], [1 - cut, 0], [1, cut], [1, 1 - cut], [1 - cut, 1], [cut, 1], [0, 1 - cut], [0, cut]].forEach((point, index) => {
                        const x = (point[0] - 0.5) * sealRadius * 2;
                        const y = (point[1] - 0.5) * sealRadius * 2;
                        if (index) { g.lineTo(x, y); } else { g.moveTo(x, y); }
                    });
                    g.closePath();
                    if (typeof g.createConicGradient === "function") {
                        const rainbow = g.createConicGradient(0.26, 0, 0);
                        ["#d9f3cf", "#9fe3d8", "#cfe9fd", "#e0b9f0", "#fff6b8", "#c2f8dc", "#a9c6e0", "#fffad9", "#d2f5c0", "#d9f3cf"].forEach((color, index) => rainbow.addColorStop(index / 9, color));
                        g.fillStyle = rainbow;
                    } else {
                        g.fillStyle = "#cfe9fd";
                    }
                    g.fill();
                    g.save();
                    g.clip();
                    g.strokeStyle = "rgba(255, 255, 255, .42)";
                    g.lineWidth = 1;
                    for (let ring = sealRadius * 0.3; ring < sealRadius * 1.6; ring += 2.2) {
                        g.beginPath(); g.arc(-sealRadius, 0, ring, 0, Math.PI * 2); g.stroke();
                    }
                    g.restore();
                    g.strokeStyle = "rgba(22, 22, 18, .4)";
                    g.lineWidth = hair;
                    g.beginPath(); g.arc(0, 0, sealRadius * 0.7, 0, Math.PI * 2); g.stroke();
                    g.fillStyle = "rgba(22, 22, 18, .82)";
                    g.textAlign = "center";
                    g.textBaseline = "middle";
                    g.font = "700 " + q(1.9) + 'px "DM Sans", sans-serif';
                    g.fillText("Ebi.", 0, q(0.1));
                    g.restore();

                    g.restore();
                    return canvas;
                };

                const exportButton = $("[data-badge-export]");
                const canExport = Boolean(exportButton) && typeof document.createElement("canvas").getContext === "function";

                const exportPNG = () => {
                    const label = exportButton.textContent;
                    const run = async () => {
                        try {
                            await Promise.all(["900 100px 'Noto Serif SC'", "800 40px 'DM Sans'", "700 40px 'DM Sans'", "500 20px 'DM Mono'"].map((font) => document.fonts.load(font)));
                        } catch (error) { /* system fonts are an acceptable fallback */ }
                        const canvas = drawFront(1280);
                        if (!canvas) { return; }
                        canvas.toBlob((blob) => {
                            if (!blob) { return; }
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = "ebi-badge-001.png";
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                            window.setTimeout(() => URL.revokeObjectURL(url), 4000);
                        }, "image/png");
                    };
                    run();
                    exportButton.textContent = "已导出";
                    window.setTimeout(() => { exportButton.textContent = label; }, 1800);
                };

                return {
                    init() {
                        paint();
                        if (canExport) { exportButton.hidden = false; exportButton.addEventListener("click", exportPNG); }
                        const flipButton = $("[data-badge-flip]");
                        if (flipButton) { flipButton.addEventListener("click", () => face()); }

                        card.addEventListener("pointerdown", (event) => {
                            if (event.pointerType === "mouse" && event.button !== 0) { return; }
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
                                lean.target = clamp(dx / 7, -11, 11);
                                pitch.target = clamp(-dy / 8, -9, 9);
                            } else if (finePointer.matches) {
                                const box = card.getBoundingClientRect();
                                lean.target = clamp(((event.clientX - box.left) / box.width - 0.5) * 10, -5, 5);
                                pitch.target = clamp(-((event.clientY - box.top) / box.height - 0.5) * 8, -4, 4);
                            } else {
                                return;
                            }
                            wake();
                        });
                        card.addEventListener("pointerup", (event) => { if (drag && event.pointerId === drag.id) { release(); } });
                        card.addEventListener("pointercancel", (event) => {
                            if (!drag || event.pointerId !== drag.id) { return; }
                            drag = null;
                            card.classList.remove("is-drag");
                            lean.target = 0;
                            pitch.target = 0;
                            wake();
                        });
                        card.addEventListener("pointerleave", () => {
                            if (!drag) { lean.target = 0; pitch.target = 0; wake(); }
                        });
                        /* keyboard activation arrives as a click with no pointer event behind it */
                        card.addEventListener("click", (event) => { if (event.detail === 0) { face(); } });
                    }
                };
            })();

            /* ---------- contact placeholders ---------- */
            const Contact = (() => {
                const status = $(".channels-status");
                let timer = 0;
                return {
                    init() {
                        $$("a[data-pending]").forEach((link) => link.addEventListener("click", (event) => {
                            event.preventDefault();
                            if (!status) { return; }
                            const name = $(".ch-zh", link);
                            status.textContent = "「" + (name ? name.textContent : "该渠道") + "」的链接整理中，稍后更新。";
                            window.clearTimeout(timer);
                            timer = window.setTimeout(() => { status.textContent = ""; }, 2800);
                        }));
                    }
                };
            })();

            /* ---------- keep the grid of tinted bands and stages in phase with the page grid ---------- */
            const Grid = (() => {
                const items = $$(".band, .stage").filter((element) => !element.classList.contains("view-stage"));
                const align = () => {
                    items.forEach((element) => {
                        const top = element.getBoundingClientRect().top + window.scrollY;
                        element.style.setProperty("--grid-y", (-(top % 96)).toFixed(1) + "px");
                    });
                };
                return {
                    init() {
                        align();
                        if ("ResizeObserver" in window) { new ResizeObserver(align).observe(document.body); }
                        else { window.addEventListener("resize", align); }
                    }
                };
            })();

            /* ---------- lifecycle ---------- */
            const init = () => {
                Toggles.init();
                Clock.init();
                Route.init();
                Spy.init();
                Today.init();
                Roller.init();
                Lens.init();
                Scope.init();
                Views.init();
                Badge.init();
                Contact.init();
                Grid.init();
                Reveal.init();
            };

            if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); } else { init(); }
        })();
    