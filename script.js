/* ============================================================
   8mind.co — interactions & animations
   GSAP + ScrollTrigger · canvas lemniscate ("8") particle field
   ============================================================ */

(function () {
    "use strict";

    // Confirm to the CSS that JS is alive: disables the CSS-only preloader
    // fallback so the two hide paths never run simultaneously.
    document.documentElement.classList.add("js-loaded");

    var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isTouch = window.matchMedia("(pointer: coarse)").matches;

    /* ---------- Preloader ---------- */
    var preloader = document.getElementById("preloader");
    function hidePreloader() {
        if (!preloader || preloader.classList.contains("is-done")) return;
        preloader.classList.add("is-done");
        // Inline styles always win over stylesheet rules — guarantees the
        // loader actually disappears regardless of any cascade edge case.
        preloader.style.opacity = "0";
        preloader.style.visibility = "hidden";
        preloader.style.pointerEvents = "none";
        setTimeout(function () { if (preloader) preloader.style.display = "none"; }, 650);
    }
    window.addEventListener("load", function () {
        setTimeout(hidePreloader, prefersReduced ? 0 : 500);
    });
    // Dismiss as soon as the DOM is ready — don't wait on slow fonts/CDN.
    if (document.readyState !== "loading") {
        setTimeout(hidePreloader, prefersReduced ? 0 : 700);
    } else {
        document.addEventListener("DOMContentLoaded", function () {
            setTimeout(hidePreloader, prefersReduced ? 0 : 700);
        });
    }
    // Safety: never trap the user behind the preloader.
    setTimeout(hidePreloader, 2000);

    /* ---------- Navbar ---------- */
    var nav = document.getElementById("nav");
    function onScrollNav() {
        nav.classList.toggle("is-scrolled", window.scrollY > 30);
    }
    window.addEventListener("scroll", onScrollNav, { passive: true });
    onScrollNav();

    var burger = document.getElementById("navBurger");
    var navLinks = document.getElementById("navLinks");
    function closeMenu() {
        burger.classList.remove("is-open");
        navLinks.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
    }
    burger.addEventListener("click", function () {
        var open = navLinks.classList.toggle("is-open");
        burger.classList.toggle("is-open", open);
        burger.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", closeMenu);
    });

    /* ---------- Lemniscate particle canvas (the "8") ---------- */
    function lemniscateField(canvas, opts) {
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = 0, H = 0, running = true, rafId = null;
        var particles = [];
        var count = opts.count;

        function resize() {
            var rect = canvas.getBoundingClientRect();
            W = rect.width; H = rect.height;
            canvas.width = W * dpr;
            canvas.height = H * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        // Lemniscate of Bernoulli, rotated to stand upright like an "8"
        function lemniscate(t, a) {
            var s = Math.sin(t), c = Math.cos(t);
            var d = 1 + s * s;
            return { x: (a * s * c) / d, y: (a * c) / d };
        }

        function makeParticle() {
            return {
                t: Math.random() * Math.PI * 2,
                speed: 0.0015 + Math.random() * 0.0035,
                drift: (Math.random() - 0.5) * 26,
                driftPhase: Math.random() * Math.PI * 2,
                size: 0.6 + Math.random() * 1.8,
                hue: Math.random() // 0 = violet, 1 = cyan
            };
        }

        for (var i = 0; i < count; i++) particles.push(makeParticle());

        function frame() {
            if (!running) return;
            ctx.clearRect(0, 0, W, H);

            var cx = W * opts.cx, cy = H * opts.cy;
            var a = Math.min(W, H) * opts.scale;

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.t += p.speed;
                p.driftPhase += 0.01;
                var pos = lemniscate(p.t, a);
                var dx = Math.sin(p.driftPhase) * p.drift;
                var dy = Math.cos(p.driftPhase * 0.8) * p.drift;
                var x = cx + pos.x + dx;
                var y = cy + pos.y + dy;

                var r = Math.round(139 + (79 - 139) * p.hue);
                var g = Math.round(124 + (209 - 124) * p.hue);
                var b = 255;
                var alpha = 0.25 + 0.55 * Math.abs(Math.sin(p.t * 1.5 + p.driftPhase));

                ctx.beginPath();
                ctx.arc(x, y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
                ctx.fill();
            }
            rafId = requestAnimationFrame(frame);
        }

        function start() {
            if (rafId === null) { running = true; rafId = requestAnimationFrame(frame); }
        }
        function stop() {
            running = false;
            if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
        }

        resize();
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", function () {
            document.hidden ? stop() : start();
        });

        if (prefersReduced) {
            // Static frame only
            running = true;
            frame();
            stop();
        } else {
            start();
        }
    }

    var heroCount = isTouch ? 240 : 480;
    lemniscateField(document.getElementById("heroCanvas"), {
        count: heroCount,
        cx: 0.68, cy: 0.46, scale: 0.62
    });
    lemniscateField(document.getElementById("ctaCanvas"), {
        count: Math.round(heroCount * 0.4),
        cx: 0.5, cy: 0.5, scale: 0.55
    });

    /* ---------- Animated counters (no GSAP, rAF + wall-clock guarantee) ---------- */
    function animateCount(el) {
        var target = parseInt(el.dataset.count, 10) || 0;
        var dur = 1600, start = null, done = false;
        function finish() { if (!done) { done = true; el.textContent = target; } }
        function step(ts) {
            if (start === null) start = ts;
            var p = Math.min((ts - start) / dur, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step); else finish();
        }
        requestAnimationFrame(step);
        // Guarantee the final value even if the tab throttles requestAnimationFrame.
        setTimeout(finish, dur + 500);
    }
    function runCountersInstant() {
        document.querySelectorAll(".stat-num").forEach(function (el) {
            el.textContent = el.dataset.count;
        });
    }

    /* ---------- Scroll reveal via IntersectionObserver ----------
       Independent of GSAP and the animation ticker: CSS transitions do the work,
       so reveals never freeze and content can never get stuck invisible. */
    (function setupReveals() {
        var groups = [
            { sel: ".section-head, .founder-inner, .cta-inner", variant: "" },
            { sel: "[data-card]", variant: "" },
            { sel: "[data-step]", variant: "x" },
            { sel: "[data-stat]", variant: "" }
        ];
        var items = [];
        groups.forEach(function (g) {
            document.querySelectorAll(g.sel).forEach(function (el) {
                el.classList.add("reveal");
                if (g.variant === "x") el.classList.add("reveal--x");
                items.push(el);
            });
        });
        if (!items.length) return;

        if (prefersReduced || !("IntersectionObserver" in window)) {
            // No observer / reduced motion: leave everything visible, fill counters.
            runCountersInstant();
            return;
        }

        // Arm the hidden start-states only now that we can guarantee the reveal.
        document.documentElement.classList.add("reveal-ready");

        var countersStarted = false;
        function reveal(el) {
            // Stagger siblings within the same parent for a cascade effect.
            var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) {
                return c.classList.contains("reveal");
            });
            var i = Math.max(0, sibs.indexOf(el));
            el.style.transitionDelay = (i * 0.1) + "s";
            el.classList.add("is-in");
            if (el.hasAttribute("data-stat") && !countersStarted) {
                countersStarted = true;
                document.querySelectorAll(".stat-num").forEach(animateCount);
            }
        }

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    reveal(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.15 });

        items.forEach(function (el) { io.observe(el); });

        // Wall-clock safety: if anything is still hidden after a while, show it.
        setTimeout(function () {
            items.forEach(function (el) { if (!el.classList.contains("is-in")) reveal(el); });
        }, 6000);
    })();

    /* ---------- Manifesto word cascade (no GSAP) ---------- */
    (function setupManifesto() {
        var manifesto = document.getElementById("manifestoText");
        if (!manifesto) return;
        var words = manifesto.textContent.trim().split(/\s+/);
        manifesto.innerHTML = words.map(function (w) {
            return '<span class="word">' + w + "</span>";
        }).join(" ");
        // Stays fully readable unless we can run the cascade (reveal-ready set,
        // reduced-motion off, observer present).
        if (prefersReduced || !("IntersectionObserver" in window) ||
            !document.documentElement.classList.contains("reveal-ready")) {
            return;
        }
        manifesto.querySelectorAll(".word").forEach(function (el, i) {
            el.style.transitionDelay = (i * 0.035) + "s";
        });
        function light() { manifesto.classList.add("is-lit"); }
        var mio = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { light(); mio.disconnect(); } });
        }, { threshold: 0.25 });
        mio.observe(manifesto);
        setTimeout(light, 6000); // readability safety
    })();

    /* ---------- GSAP animations (enhancement only) ---------- */
    // If GSAP or ScrollTrigger failed to load (offline, ad-blocker, firewall),
    // bail out cleanly — all content is visible by default and reveals/counters
    // above already ran, so the page still works perfectly without animation.
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
        return;
    }
    gsap.registerPlugin(ScrollTrigger);
    // Use real elapsed time instead of clamping big frame gaps. On a throttled
    // tab or slow device this makes animations catch up/snap forward rather than
    // freezing mid-way and leaving content invisible.
    gsap.ticker.lagSmoothing(0);

    if (prefersReduced) {
        // Show everything immediately, no motion
        gsap.set(".hero-line-inner, .reveal-line", { clearProps: "all" });
        document.querySelectorAll(".manifesto-text").forEach(function (el) {
            el.style.opacity = 1;
        });
        runCountersInstant();
        return;
    }

    // Hero intro
    var intro = gsap.timeline({ delay: 0.55 });
    intro.from(".hero-line-inner", {
        yPercent: 110,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.12
    }).from(".reveal-line", {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12
    }, "-=0.7").from(".nav-inner", {
        // Opacity only: a transform here would turn .nav-inner into the
        // containing block of the fixed mobile menu overlay and collapse it
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "all"
    }, "-=0.8");

    // Wall-clock safety net: if the animation ticker stalls (throttled/background
    // tab, lagSmoothing, very slow device), force the intro to its finished state
    // so the hero, nav and CTAs can never stay stuck invisible. setTimeout is
    // independent of requestAnimationFrame, so it fires even when GSAP is frozen.
    setTimeout(function () {
        if (intro && intro.progress() < 1) intro.progress(1);
    }, 2800);

    // Hero canvas parallax on scroll
    gsap.to("#heroCanvas", {
        yPercent: 18,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });

    /* ---------- Card spotlight (desktop) ---------- */
    if (!isTouch) {
        document.querySelectorAll(".offer-card").forEach(function (card) {
            card.addEventListener("pointermove", function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty("--mx", (e.clientX - r.left) + "px");
                card.style.setProperty("--my", (e.clientY - r.top) + "px");
            });
        });

        /* ---------- Magnetic buttons ---------- */
        document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
            btn.addEventListener("pointermove", function (e) {
                var r = btn.getBoundingClientRect();
                var x = e.clientX - r.left - r.width / 2;
                var y = e.clientY - r.top - r.height / 2;
                gsap.to(btn, { x: x * 0.18, y: y * 0.3, duration: 0.4, ease: "power3.out" });
            });
            btn.addEventListener("pointerleave", function () {
                gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" });
            });
        });
    }
})();
