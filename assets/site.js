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
    //
    // A dialog with data-path (hardware, software, design) also has its own address: while
    // it is open the address bar shows /hardware, and closing it shows / again. The address
    // is swapped in place (replaceState), so no history entries are added and Back works as
    // it does on the homepage. Visiting /hardware directly lands on hardware/index.html, which sends
    // the browser to /?open=hardware; that opens the dialog and shows /hardware again.
    // /software and /design work the same way.
    const openers = new WeakMap();
    const routing = location.protocol.startsWith("http"); // not on file:// previews
    const pathOf = (dialog) => (dialog.dataset.path ? "/" + dialog.dataset.path : "");
    const setAddress = (path) => {
        if (routing && location.pathname !== path) history.replaceState(null, "", path + location.hash);
    };

    const openDialog = (dialog, opener) => {
        if (!dialog || dialog.open) return;
        if (opener) openers.set(dialog, opener);
        dialog.showModal();
        if (pathOf(dialog)) setAddress(pathOf(dialog));
    };

    document.querySelectorAll("[data-dialog]").forEach((opener) => {
        opener.addEventListener("click", () => {
            openDialog(document.getElementById(opener.dataset.dialog), opener);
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

        // Put the address back as soon as the dialog closes, however it was closed. This
        // watches the open attribute rather than the close event, which is queued and can
        // arrive late; the observer runs right after the change.
        if (pathOf(dialog)) {
            new MutationObserver(() => {
                if (!dialog.open) setAddress("/");
            }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
        }
    });

    // Arriving at /hardware, /software or /design (via ?open=…, or straight at the path).
    if (routing) {
        const here = location.pathname.replace(/\/+$/, "");
        const wanted = new URLSearchParams(location.search).get("open") || here.slice(1);
        const target = wanted && document.querySelector(`dialog[data-path="${CSS.escape(wanted)}"]`);
        if (target) {
            history.replaceState(null, "", "/" + location.hash); // drop ?open=…
            openDialog(target);
        }
    }
})();
