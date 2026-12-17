// Portrait reveal and dialogs for the homepage.

(() => {
    const setRevealed = (control, on) => {
        control.setAttribute("aria-pressed", on ? "true" : "false");
    };

    // Reveal: a mouse or trackpad reveals on hover (data-reveal="hover"); touch, pen and
    // keyboard toggle on activation. The choice follows the input that produced each event,
    // so hybrid devices behave correctly whichever input is used.
    document.querySelectorAll("[data-reveal]").forEach((control) => {
        const hoverMode = control.dataset.reveal === "hover";
        let lastPointer = "";

        control.addEventListener("pointerdown", (event) => {
            lastPointer = event.pointerType;
        });

        if (hoverMode) {
            control.addEventListener("pointerenter", (event) => {
                if (event.pointerType === "mouse") setRevealed(control, true);
            });
            control.addEventListener("pointerleave", (event) => {
                if (event.pointerType === "mouse") setRevealed(control, false);
            });
        }

        control.addEventListener("click", (event) => {
            // A mouse click on a hover-revealed sketch changes nothing: hover already shows the photo.
            if (hoverMode && event.detail > 0 && lastPointer === "mouse") return;
            setRevealed(control, control.getAttribute("aria-pressed") !== "true");
        });
    });

    // Dialogs: open from any [data-dialog] control, close on Close, Escape or a backdrop click,
    // then return focus to the control that opened them.
    const openers = new WeakMap();

    document.querySelectorAll("[data-dialog]").forEach((opener) => {
        opener.addEventListener("click", () => {
            const dialog = document.getElementById(opener.dataset.dialog);
            if (!dialog || dialog.open) return;
            openers.set(dialog, opener);
            dialog.showModal();
        });
    });

    document.querySelectorAll("dialog").forEach((dialog) => {
        dialog.querySelectorAll("[data-close]").forEach((button) => {
            button.addEventListener("click", () => dialog.close());
        });

        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });

        dialog.addEventListener("close", () => {
            dialog.querySelectorAll("[data-reveal]").forEach((control) => setRevealed(control, false));
            const opener = openers.get(dialog);
            if (opener) opener.focus();
        });
    });
})();
