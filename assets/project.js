// Project pages: image carousel (type 1) and slide deck (type 2).

(() => {
    // ---------- carousel ----------
    // The current slide sits in front; the next two show behind it, faded, as in Figma.
    document.querySelectorAll(".carousel").forEach((carousel) => {
        const slides = [...carousel.querySelectorAll(".carousel-slide")];
        const status = carousel.querySelector(".carousel-status");
        let current = 0;

        const show = (index) => {
            current = (index + slides.length) % slides.length;
            slides.forEach((slide, i) => {
                const pos = (i - current + slides.length) % slides.length;
                slide.dataset.pos = pos <= 2 ? String(pos) : "hidden";
                slide.setAttribute("aria-hidden", pos === 0 ? "false" : "true");
                const video = slide.querySelector("video");
                if (video && pos !== 0) video.pause();
            });
            if (status) status.textContent = `${current + 1} / ${slides.length}`;
        };

        carousel.querySelector(".carousel-btn.prev")?.addEventListener("click", () => show(current - 1));
        carousel.querySelector(".carousel-btn.next")?.addEventListener("click", () => show(current + 1));
        carousel.addEventListener("keydown", (event) => {
            if (event.target.closest("video")) return;
            if (event.key === "ArrowLeft") show(current - 1);
            if (event.key === "ArrowRight") show(current + 1);
        });

        show(0);
    });

    // ---------- slide deck ----------
    document.querySelectorAll(".deck").forEach((deck) => {
        const slides = [...deck.querySelectorAll(".deck-slide")];
        const label = deck.querySelector(".deck-label");
        let current = 0;

        const show = (index) => {
            current = (index + slides.length) % slides.length;
            slides.forEach((slide, i) => {
                slide.classList.toggle("is-current", i === current);
                slide.setAttribute("aria-hidden", i === current ? "false" : "true");
            });
            if (label) label.textContent = `slide ${current + 1}`;
        };

        deck.querySelector(".deck-btn.prev")?.addEventListener("click", () => show(current - 1));
        deck.querySelector(".deck-btn.next")?.addEventListener("click", () => show(current + 1));
        deck.addEventListener("keydown", (event) => {
            if (event.key === "ArrowLeft") show(current - 1);
            if (event.key === "ArrowRight") show(current + 1);
        });

        show(0);
    });

    // ---------- one screen, no page scroll ----------
    // On windows at least 900 × 600, lock the page to the window (.fit, see project.css)
    // and lower the text scale --t until nothing runs past the bottom of the content area.
    // If even the smallest scale doesn't fit, drop .fit and let the page scroll.
    const body = document.body;
    const main = document.querySelector("main.content");
    const roomy = window.matchMedia("(min-width: 900px) and (min-height: 600px)");
    const MIN_SCALE = 0.65;

    const overflows = () => {
        const limit = main.getBoundingClientRect().bottom + 1;
        return [...main.querySelectorAll(".project-text, .project-link, .deck, .carousel")]
            .some((el) => el.getBoundingClientRect().bottom > limit);
    };

    // The peek (pages with a large screenshot, see project.css): size the deck and text
    // into a first row that ends where the screenshot should start, so the caption and
    // the top of the screenshot show at the bottom of the window. Text steps down like
    // .fit; if it can't fit, drop .peek and the page lays out as usual.
    const figure = document.querySelector(".project-figure");
    const projectBody = document.querySelector(".project-body");
    const MIN_TOP = 220; // never squeeze the deck and text into less than this

    const peek = () => {
        body.classList.add("peek");
        // How much of the figure shows: the caption plus the top of the screenshot.
        const visible = Math.min(200, Math.max(120, innerHeight * 0.16));
        for (let t = 1; t >= MIN_SCALE - 1e-9; t -= 0.025) {
            body.style.setProperty("--t", t.toFixed(3));
            const cs = getComputedStyle(projectBody);
            const rowTop = projectBody.getBoundingClientRect().top + scrollY + parseFloat(cs.paddingTop);
            const gap = parseFloat(cs.rowGap) || 0;
            const topH = Math.round(innerHeight - visible - gap - rowTop);
            if (topH < MIN_TOP) break;
            body.style.setProperty("--top-h", topH + "px");
            const limit = rowTop + topH + 1 - scrollY;
            const over = [...projectBody.querySelectorAll(".project-text, .project-link, .deck")]
                .some((el) => !figure.contains(el) && el.getBoundingClientRect().bottom > limit);
            if (!over) return;
        }
        body.classList.remove("peek");
        body.style.removeProperty("--t");
        body.style.removeProperty("--top-h");
    };

    const fit = () => {
        body.style.removeProperty("--t");
        body.style.removeProperty("--top-h");
        body.classList.remove("peek");
        if (figure && projectBody && roomy.matches) {
            body.classList.remove("fit");
            peek();
            return;
        }
        // Pages that scroll instead: the sketch gallery (type 3, Nova), whose tall sketches
        // get too small, and any page with a large screenshot below its content (Groundhog).
        const scrolls = body.classList.contains("type-3") || !!document.querySelector(".project-figure");
        body.classList.toggle("fit", roomy.matches && !!main && !scrolls);
        if (!body.classList.contains("fit")) return;
        for (let t = 1; t >= MIN_SCALE - 1e-9; t -= 0.025) {
            body.style.setProperty("--t", t.toFixed(3));
            if (!overflows()) return;
        }
        body.classList.remove("fit"); // too much to fit legibly: scroll instead
        body.style.removeProperty("--t");
    };

    let pending = 0;
    const refit = () => {
        clearTimeout(pending);
        pending = setTimeout(fit, 30);
    };

    fit();
    window.addEventListener("resize", refit);
    window.addEventListener("load", refit);
    if (document.fonts) document.fonts.ready.then(refit);
    // Late web fonts or images change text and image sizes after the first fit; refit
    // when any of them resizes (fit is idempotent, so this settles after one pass).
    if (window.ResizeObserver && main) {
        const ro = new ResizeObserver(refit);
        main.querySelectorAll(".project-text, .project-link").forEach((el) => ro.observe(el));
    }
    document.querySelectorAll("main img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", refit, { once: true });
    });
})();
