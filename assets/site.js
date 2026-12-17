// Portrait spotlight and project dialogs for the homepage.

(() => {
    // ---------- portrait spotlight ----------
    // A soft circle reveals the headshot through the sketch. With a mouse or trackpad it
    // follows the pointer while hovering. A touch or pen tap places it at the tap point,
    // and another tap hides it. Enter or Space reveals the whole photo, and pressing again
    // restores the sketch. The behavior follows each event's pointerType, so hybrid devices
    // work with whichever input is used. A double-click (or double-tap) reveals the whole
    // photo for good: after that, nothing hides it until the page is reloaded.
    const control = document.querySelector(".portrait-reveal");
    if (control) {
        const svg = control.querySelector("svg");
        const circle = svg.querySelector(".spotlight-circle");
        const RADIUS = 95; // viewBox units (the sketch is 694 wide)
        const FULL = 900; // radius that covers the whole portrait
        let lastPointer = "";
        let frame = 0;
        let pinned = false;

        const toViewBox = (event) => {
            const point = svg.createSVGPoint();
            point.x = event.clientX;
            point.y = event.clientY;
            return point.matrixTransform(svg.getScreenCTM().inverse());
        };

        const place = (x, y, r) => {
            circle.setAttribute("cx", x.toFixed(1));
            circle.setAttribute("cy", y.toFixed(1));
            circle.setAttribute("r", r);
        };

        const setOn = (on) => control.setAttribute("aria-pressed", on ? "true" : "false");
        const isOn = () => control.getAttribute("aria-pressed") === "true";

        control.addEventListener("pointerdown", (event) => {
            lastPointer = event.pointerType;
        });

        control.addEventListener("pointerenter", (event) => {
            if (pinned || event.pointerType !== "mouse") return;
            const p = toViewBox(event);
            place(p.x, p.y, RADIUS);
            setOn(true);
        });

        control.addEventListener("pointermove", (event) => {
            if (pinned || event.pointerType !== "mouse") return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const p = toViewBox(event);
                place(p.x, p.y, RADIUS);
                if (!isOn()) setOn(true);
            });
        });

        control.addEventListener("pointerleave", (event) => {
            if (pinned || event.pointerType !== "mouse") return;
            cancelAnimationFrame(frame);
            setOn(false);
        });

        control.addEventListener("click", (event) => {
            if (pinned) return;
            const keyboard = event.detail === 0;
            // Mouse clicks change nothing: the spotlight already follows the pointer.
            if (!keyboard && lastPointer === "mouse") return;
            if (isOn()) {
                setOn(false);
                return;
            }
            if (keyboard) {
                place(347, 236, FULL);
            } else {
                const p = toViewBox(event);
                place(p.x, p.y, RADIUS * 1.25);
            }
            setOn(true);
        });

        control.addEventListener("dblclick", (event) => {
            event.preventDefault(); // no double-tap zoom or text selection
            pinned = true;
            cancelAnimationFrame(frame);
            place(347, 236, FULL);
            setOn(true);
        });

        control.addEventListener("blur", () => {
            if (!pinned && lastPointer !== "mouse") setOn(false);
        });
    }

    // ---------- project dialogs ----------
    // Open from any [data-dialog] control, close on Close, Escape or a backdrop click,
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
            const opener = openers.get(dialog);
            if (opener) opener.focus();
        });
    });
})();
