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
})();
