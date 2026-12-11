// The Figma prototype uses "Navigate to" with an Instant transition on every
// hotspot, so pages swap with no animation. To keep the swap instant in the
// browser, preload the other pages' artwork as soon as this page is idle.
(function () {
    var pages = ['home', 'hardware', 'software', 'design'];
    function preload() {
        pages.forEach(function (name) {
            var img = new Image();
            img.src = 'images/' + name + '.png';
        });
    }
    if ('requestIdleCallback' in window) {
        requestIdleCallback(preload);
    } else {
        window.addEventListener('load', preload);
    }
})();
