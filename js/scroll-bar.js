/* The phone's top bar follows the thumb.
   Down the page it slides out of the way; the smallest move back up brings it
   in again, so the menu is one tap away from anywhere on a long page instead of
   only at the very top. It never hides near the top, and it stays put while the
   side menu is open. The desktop is untouched: css/scroll-bar.css only pins the
   bar at phone width, on the phone's own home layout. */
(function () {
  var bar = document.querySelector(".topbar");
  if (!bar) return;

  var TOP = 14;   /* above this many pixels the bar is always out */
  var DOWN = 3;   /* a downward move this big counts as reading on */
  var UP = -1;    /* any upward move at all counts as reaching for the menu */

  var lastY = window.scrollY || window.pageYOffset || 0;
  var hidden = false;

  function set(hide) {
    if (hide === hidden) return;
    hidden = hide;
    bar.classList.toggle("bar-hidden", hide);
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var dy = y - lastY;
    if (!dy) return;
    if (y <= TOP) set(false);
    else if (dy <= UP) set(false);
    else if (dy >= DOWN && y > 64) set(true);
    lastY = y;
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  /* the drawer is never opened behind a bar that has slid away */
  function watchDrawer() {
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      if (document.body.classList.contains("menu-open")) set(false);
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
  watchDrawer();

  onScroll();
})();
