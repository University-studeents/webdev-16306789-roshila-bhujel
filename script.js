/* ==========================================================
   WellBeingHub: page behaviour
   All the words, pictures and forms live in index.html.
   This file only makes them interactive.
   ========================================================== */
(function () {
"use strict";

var html = document.documentElement;
var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (still) html.classList.add("still");

function $(sel, el) { return (el || document).querySelector(sel); }
function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
function later(fn, ms) { return setTimeout(fn, still ? 0 : ms); }

/* Keep keyboard focus inside an open pop-up */
function trapTab(e, box) {
  var items = $$("button:not([disabled]), input, select, textarea", box).filter(function (el) {
    return el.offsetParent !== null;
  });
  if (!items.length) return;
  var first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}


/* ---------- Glossy animated buttons ----------
   The button text stays in index.html. Here we only wrap it in the
   decorative layers (glass, shine, particles, click splash) that the
   glossy style in style.css needs. */
var SPLASH_LINES = [
  "M93.3368 136.663C49.6104 128.127 30.5087 134.168 2.08112 145.122",
  "M94.6914 170.451C55.042 190.819 43.7361 207.401 28.1198 233.623",
  "M147.365 181.074C124.487 219.412 123.652 239.483 124.252 270.021",
  "M209.461 179.848L209.461 271.744",
  "M271.59 181.074C294.468 219.412 295.303 239.483 294.703 270.021",
  "M327.264 170.451C366.913 190.819 378.219 207.401 393.835 233.623",
  "M329.618 136.663C373.345 128.127 392.446 134.168 420.874 145.122",
  "M328.313 104.665C355.465 69.244 373.772 61.0955 402.313 50.4414",
  "M268.666 93.3922C282.624 50.9621 297.219 37.204 320.646 17.6894",
  "M209.461 93.5837L209.461 1.68781",
  "M150.289 93.3922C136.331 50.9621 121.736 37.204 98.3089 17.6894",
  "M93.6422 104.665C66.4898 69.244 48.1828 61.0955 19.6421 50.4414"
];
var PARTICLES = [
  "--a:-45deg;--x:53%;--y:15%;--d:4em;--f:0.7;--t:0.15",
  "--a:150deg;--x:40%;--y:70%;--d:7.5em;--f:0.8;--t:0.08",
  "--a:10deg;--x:90%;--y:65%;--d:7em;--f:0.6;--t:0.25",
  "--a:-120deg;--x:15%;--y:10%;--d:4em",
  "--a:-175deg;--x:10%;--y:25%;--d:5.25em;--f:0.6;--t:0.32",
  "--a:-18deg;--x:80%;--y:25%;--d:4.75em;--f:0.5;--t:0.4",
  "--a:-30deg;--x:60%;--y:45%;--d:9em;--f:0.9;--t:0.5",
  "--a:175deg;--x:9%;--y:30%;--d:6em;--f:0.95;--t:0.6",
  "--a:-10deg;--x:89%;--y:25%;--d:4.5em;--f:0.55;--t:0.67",
  "--a:-140deg;--x:40%;--y:10%;--d:5em;--f:0.85;--t:0.75",
  "--a:90deg;--x:45%;--y:65%;--d:4em;--f:0.5;--t:0.83",
  "--a:30deg;--x:70%;--y:80%;--d:6.5em;--f:0.75;--t:0.92"
];
var GLOSS_BEFORE =
  '<svg class="gb-splash" width="423" height="274" viewBox="0 0 423 274" fill="none" stroke="currentColor" aria-hidden="true">' +
  SPLASH_LINES.map(function (d) { return '<path d="' + d + '" stroke-linecap="round"></path>'; }).join("") +
  "</svg>" +
  '<span class="gb-particles" aria-hidden="true">' +
  PARTICLES.map(function (p) { return '<span class="gb-particle" style="' + p + '"></span>'; }).join("") +
  "</span>" +
  '<span class="gb-electric" aria-hidden="true"></span>' +
  '<span class="gb-glass" aria-hidden="true"></span>' +
  '<span class="gb-reflex" aria-hidden="true"></span>' +
  '<span class="gb-outline" aria-hidden="true"><span class="gb-rainbow"></span></span>';
var GLOSS_AFTER =
  '<span class="gb-liquid" aria-hidden="true"><span class="gb-wave"></span></span>' +
  '<span class="gb-bg" aria-hidden="true"></span>';

$$(".btn.primary, .btn.ghost").forEach(function (btn) {
  var wrap = document.createElement("span");
  var text = document.createElement("span");
  wrap.className = "gb-wrap";
  text.className = "gb-text";
  while (btn.firstChild) text.appendChild(btn.firstChild); /* keep the HTML text as it is */
  wrap.innerHTML = GLOSS_BEFORE;
  wrap.appendChild(text);
  wrap.insertAdjacentHTML("beforeend", GLOSS_AFTER);
  btn.appendChild(wrap);

  /* purple splash when the button is clicked */
  var zapTimer;
  btn.addEventListener("click", function () {
    clearTimeout(zapTimer);
    wrap.classList.remove("is-zap");
    requestAnimationFrame(function () { wrap.classList.add("is-zap"); });
    zapTimer = setTimeout(function () { wrap.classList.remove("is-zap"); }, 900);
  });
});


/* ---------- Bigger text button (remembered between visits and pages) ---------- */
var bigBtn = $("#big-text");
function setBig(on) {
  html.classList.toggle("big", on);
  bigBtn.setAttribute("aria-pressed", on);
  try { localStorage.setItem("big", on ? "1" : "0"); } catch (e) {}
}
try { setBig(localStorage.getItem("big") === "1"); } catch (e) { setBig(false); }
bigBtn.addEventListener("click", function () { setBig(!html.classList.contains("big")); });


/* ---------- Mobile menu ---------- */
var burger = $("#burger");
var mnav = $("#mnav");
var menuOpen = false;

function setMenu(open) {
  menuOpen = open;
  burger.classList.toggle("x", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mnav.classList.toggle("open", open);
  mnav.setAttribute("aria-hidden", !open);
  mnav.inert = !open;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) later(function () { $("a", mnav).focus(); }, 350);
}
burger.addEventListener("click", function () { setMenu(!menuOpen); });
/* every page is a section of this one page, so close the menu after picking one */
$$("a", mnav).forEach(function (a) {
  a.addEventListener("click", function () { if (menuOpen) setMenu(false); });
});
window.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && menuOpen) { setMenu(false); burger.focus(); }
});


/* ---------- Page colour, header shadow and fade-in ---------- */
var header = $("header.site");
var worlds = $$("[data-world]");
if (worlds.length) html.style.setProperty("--accent", worlds[0].dataset.accent);

if ("IntersectionObserver" in window) {
  var enterWatch = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("entered"); enterWatch.unobserve(en.target); }
    });
  /* fade a page in as soon as its top comes into view. (A percentage threshold
     never fires on phones for very tall pages like Events, leaving them invisible.) */
  }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
  worlds.forEach(function (w) { enterWatch.observe(w); });
} else {
  worlds.forEach(function (w) { w.classList.add("entered"); });
}

/* All the pages live in index.html, but only one is shown at a time.
   The menu links (#home, #services, #events, #stories, #contact) switch
   between them, and the browser Back button works too. */
var navTabs = $(".nav-tabs");
var navSets = [$$(".nav-tab", navTabs), $$("a", mnav)];
var views = $$(".view");
var viewNames = views.map(function (v) { return v.id.replace("view-", ""); });
var current = -1;

function showPage(name, moveFocus) {
  var k = viewNames.indexOf(name);
  if (k < 0) return false;
  views.forEach(function (v, n) { v.hidden = n !== k; });
  var view = views[k], first = $("[data-world]", view);
  document.body.dataset.sky = view.dataset.sky; /* each page has its own time of day */
  if (first) html.style.setProperty("--accent", first.dataset.accent);
  navTabs.style.setProperty("--active", k);
  navSets.forEach(function (set) {
    set.forEach(function (a, n) {
      if (n === k) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  });
  document.title = (k ? navSets[0][k].textContent + " · " : "") + "WellBeingHub";
  window.scrollTo(0, 0);
  if (moveFocus && current !== k) {
    var heading = $("h1, h2", view);
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }
  current = k;
  backBtn.hidden = k === 0; /* no Back button on the home page */
  if (typeof measure === "function") measure();
  return true;
}

/* Back button in the menu bar: returns to the page you were on before */
var backBtn = $("#go-back");
var trail = []; /* the pages you have moved through on this site, oldest first */
backBtn.addEventListener("click", function () {
  if (trail.length > 1) history.back(); /* same as the browser's Back button */
  else location.hash = "#home";         /* opened straight on this page: go home */
});

function fromHash(moveFocus) {
  if (!showPage(location.hash.slice(1), moveFocus) && current < 0) showPage("home", false);
}
fromHash(false);
trail.push(current);
window.addEventListener("hashchange", function () {
  var before = current;
  fromHash(true);
  if (current === before) return;
  /* going back to the page before this one, or on to a new one? */
  if (trail.length > 1 && trail[trail.length - 2] === current) trail.pop();
  else trail.push(current);
});

/* Progress bar along the top (how far down this page you are) */
var bar = $("#progress-bar");
var maxScroll = 1, progress = 0, shown = 0;
function measure() { maxScroll = Math.max(1, html.scrollHeight - window.innerHeight); }
function onScroll() {
  progress = Math.min(1, window.scrollY / maxScroll);
  header.classList.toggle("scrolled", window.scrollY > 30);
}
measure(); onScroll(); shown = progress;
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", measure);
if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
(function drawBar() {
  shown += (progress - shown) * (still ? 1 : 0.08);
  bar.style.transform = "scaleX(" + shown + ")";
  requestAnimationFrame(drawBar);
})();

/* Ripple where you click */
var ripples = $("#ripples");
window.addEventListener("pointerdown", function (e) {
  if (still || e.button > 0) return;
  var dot = document.createElement("span");
  dot.className = "ripple";
  dot.style.left = e.clientX + "px";
  dot.style.top = e.clientY + "px";
  ripples.appendChild(dot);
  setTimeout(function () { dot.remove(); }, 700);
}, { passive: true });

/* Show or hide a form error message */
function showError(input, errorId, on) {
  $("#" + errorId).hidden = !on;
  input.setAttribute("aria-invalid", on);
  if (on) input.setAttribute("aria-describedby", errorId);
  else input.removeAttribute("aria-describedby");
}


/* ==========================================================
   SERVICES PAGE: search, topic chips, turning ring, details pop-up
   ========================================================== */
(function () {
  var ring = $("#svc-ring");
  if (!ring) return; /* not on the Services page */

  var cards = $$(".svc-ring-card", ring);
  var search = $("#q");
  var chips = $$(".chip");
  var topic = "all";
  var spin = { rot: 0, target: null, hold: false, manual: 0 };
  var shownCards = cards.slice();
  var morphTimer;
  var listItems = $$(".svc-item"); /* the simple list under the ring */

  function filterServices() {
    var word = search.value.trim().toLowerCase();
    shownCards = cards.filter(function (card) {
      var details = document.getElementById(card.dataset.svc);
      var text = (card.textContent + " " + details.textContent).toLowerCase();
      return (topic === "all" || card.dataset.cat === topic) && (!word || text.indexOf(word) >= 0);
    });
    cards.forEach(function (card, q) {
      var k = shownCards.indexOf(card), on = k >= 0;
      card.classList.toggle("is-out", !on);
      card.tabIndex = on ? 0 : -1;
      card.setAttribute("aria-hidden", !on);
      card.style.setProperty("--i", on ? k : q);
    });
    /* the list shows the same services as the ring */
    listItems.forEach(function (item) {
      item.hidden = !shownCards.some(function (card) { return card.dataset.svc === item.dataset.svc; });
    });
    var n = shownCards.length;
    ring.style.setProperty("--n", Math.max(1, n));
    ring.style.setProperty("--rf", n > 1 ? 1 / Math.tan(Math.PI / n) : 0);
    $("#svc-count").textContent = n;
    $(".svc-turn").hidden = n < 2;
    $("#svc-empty-word").textContent = search.value;
    $("#svc-empty").hidden = n > 0;

    /* swing the ring back to the front while the cards rearrange */
    ring.classList.add("is-morphing");
    spin.hold = false;
    spin.target = Math.round(spin.rot / 360) * 360;
    spin.manual = performance.now() + 2500;
    clearTimeout(morphTimer);
    morphTimer = setTimeout(function () { ring.classList.remove("is-morphing"); }, 1100);
  }

  function chooseTopic(chip) {
    topic = chip.dataset.cat;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip); });
    filterServices();
  }

  search.addEventListener("input", filterServices);
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () { chooseTopic(chip); });
  });

  /* the Mind / Body / Family cards near the top jump down to Services with that topic chosen */
  $$("[data-topic]").forEach(function (link) {
    link.addEventListener("click", function () {
      var chip = chips.filter(function (c) { return c.dataset.cat === link.dataset.topic; })[0];
      if (chip) chooseTopic(chip);
    });
  });

  function turn(dir) {
    var n = shownCards.length;
    if (n < 2) return;
    var step = 360 / n;
    var from = spin.target !== null ? spin.target : Math.round(spin.rot / step) * step;
    spin.manual = performance.now() + 4000;
    spin.target = from + dir * step;
  }
  $$("[data-turn]").forEach(function (btn) {
    btn.addEventListener("click", function () { turn(+btn.dataset.turn); });
  });
  $(".svc-stage").addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); turn(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); turn(1); }
  });

  /* the ring turns slowly by itself, and pauses while you point at a card */
  var ringVisible = true, lastTime = performance.now(), lastRot = null;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { ringVisible = entries[0].isIntersecting; }).observe(ring);
  }
  (function spinRing(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
    lastTime = now;
    if (ringVisible && !document.hidden) {
      if (spin.target !== null) {
        spin.rot += (spin.target - spin.rot) * Math.min(1, dt * 6);
        if (Math.abs(spin.target - spin.rot) < 0.05) { spin.rot = spin.target; spin.target = null; }
      } else if (!spin.hold && now > spin.manual && !still) {
        spin.rot += 12 * dt;
      }
      if (spin.rot !== lastRot) {
        ring.style.setProperty("--rot", spin.rot.toFixed(2) + "deg");
        lastRot = spin.rot;
      }
    }
    requestAnimationFrame(spinRing);
  })(performance.now());

  cards.forEach(function (card) {
    card.addEventListener("mouseenter", function () { spin.hold = true; });
    card.addEventListener("mouseleave", function () { spin.hold = false; });
    card.addEventListener("focus", function () { spin.hold = true; });
    card.addEventListener("blur", function () { spin.hold = false; });
    card.addEventListener("click", function () { openService(card); });
  });

  /* "Read more" in the list opens the same details pop-up as the card */
  $$(".svc-item-more").forEach(function (btn) {
    btn.addEventListener("click", function () { openService(btn); });
  });

  /* Service details pop-up (grows out of the card) */
  var openDive = null, diveOpener = null;

  function placeOver(box, el) {
    var r = el.getBoundingClientRect();
    box.style.top = r.top + "px";
    box.style.left = r.left + "px";
    box.style.width = r.width + "px";
    box.style.height = r.height + "px";
  }
  function clearPlace(box) {
    box.style.top = box.style.left = box.style.width = box.style.height = "";
  }

  function openService(card) {
    var box = document.getElementById(card.dataset.svc);
    openDive = box;
    diveOpener = card;
    placeOver(box, card);
    box.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { clearPlace(box); box.classList.add("full"); });
    });
    later(function () { $(".dive-close", box).focus(); }, 500);
  }

  function closeService() {
    var box = openDive, card = diveOpener;
    if (!box) return;
    openDive = null;
    placeOver(box, card);
    box.classList.remove("full");
    later(function () {
      box.hidden = true;
      clearPlace(box);
      document.body.style.overflow = "";
      card.focus();
    }, 550);
  }

  $$(".dive").forEach(function (box) {
    $$("[data-close]", box).forEach(function (btn) {
      btn.addEventListener("click", closeService);
    });
  });

  window.addEventListener("keydown", function (e) {
    if (!openDive) return;
    if (e.key === "Escape") closeService();
    else if (e.key === "Tab") trapTab(e, openDive);
  });
})();


/* ==========================================================
   EVENTS PAGE: booking cards and the booking pop-up
   ========================================================== */
(function () {
  var portal = $("#booking");
  if (!portal) return; /* not on the Events page */

  var evCards = $$(".ev-card2");
  var bkForm = $("#bk-form");
  var bkDone = $("#bk-done");
  var bkSteps = $$(".bk-steps li", portal);
  var panes = $$(".pane", portal);
  var bk = { ev: null, opener: null, step: 0, open: false };

  /* if a photo file is missing, swap the broken image for the coloured panel */
  $$("img.ev-photo").forEach(function (img) {
    img.addEventListener("error", function () {
      var panel = document.createElement("div");
      panel.className = "ev-photo ev-photo-empty";
      panel.setAttribute("aria-hidden", "true");
      img.replaceWith(panel);
    });
  });

  evCards.forEach(function (ev) {
    ev.dataset.left = ev.dataset.spaces;
    $("button", ev).addEventListener("click", function (e) { openBooking(ev, e.currentTarget); });
  });

  /* ---------- Calendar: pick a day to see its sessions ---------- */
  var cal = $("#cal");
  var calGrid = $(".cal-grid", cal);
  var monthSelect = $("#cal-month");
  var yearSelect = $("#cal-year");
  var firstYear = +yearSelect.options[0].value;
  var lastYear = +yearSelect.options[yearSelect.options.length - 1].value;
  var today = new Date(); today.setHours(0, 0, 0, 0);

  function parseDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function isoOf(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  /* e.g. "Tuesday 22 December 2026" (written the same way as on the cards) */
  function longDate(d) {
    return d.toLocaleDateString("en-GB", { weekday: "long" }) + " " + d.getDate() + " " +
      d.toLocaleDateString("en-GB", { month: "long" }) + " " + d.getFullYear();
  }

  /* each card shows its first date; it then repeats every 2 weeks until the calendar's end date */
  var endDate = parseDate(cal.dataset.end);
  var sessionsOn = {}; /* "2026-12-08": [cards on that day] */
  var firstSession = null;
  evCards.forEach(function (ev) {
    ev.dataset.firstText = $(".ev-date-text", ev).textContent;
    for (var d = parseDate(ev.dataset.date); d <= endDate; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 14)) {
      (sessionsOn[isoOf(d)] = sessionsOn[isoOf(d)] || []).push(ev);
      if (!firstSession || d < firstSession) firstSession = d;
    }
  });

  /* open on this month if sessions are running now, otherwise on the month of the first session */
  var startFrom = today >= firstSession && today <= endDate ? today : firstSession;
  var view = { y: startFrom.getFullYear(), m: startFrom.getMonth() };
  var selectedIso = null;

  function drawCalendar() {
    monthSelect.value = view.m;
    yearSelect.value = view.y;
    $("#cal-title").textContent = new Date(view.y, view.m, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    $("#cal-prev").disabled = view.y === firstYear && view.m === 0;
    $("#cal-next").disabled = view.y === lastYear && view.m === 11;

    $$(".cal-day", calGrid).forEach(function (cell) { cell.remove(); });
    var first = new Date(view.y, view.m, 1);
    var lead = (first.getDay() + 6) % 7; /* weeks start on Monday */
    var daysInMonth = new Date(view.y, view.m + 1, 0).getDate();
    var cells = Math.ceil((lead + daysInMonth) / 7) * 7;

    for (var i = 0; i < cells; i++) {
      var d = new Date(view.y, view.m, 1 - lead + i);
      var iso = isoOf(d);
      var list = sessionsOn[iso] || [];
      var cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day" +
        (d.getMonth() !== view.m ? " cal-out" : "") +
        (+d === +today ? " cal-today" : "") +
        (list.length ? " cal-has" : "") +
        (iso === selectedIso ? " is-selected" : "");
      cell.setAttribute("aria-label", longDate(d) + ", " +
        (list.length ? list.length + " session" + (list.length > 1 ? "s" : "") : "no sessions"));
      if (iso === selectedIso) cell.setAttribute("aria-pressed", "true");
      var dots = list.map(function (ev) {
        return '<span class="cal-dot" style="--c: ' + ev.style.getPropertyValue("--c") + ';"></span>';
      }).join("");
      cell.innerHTML = '<span class="cal-num">' + d.getDate() + "</span>" +
        (dots ? '<span class="cal-dots" aria-hidden="true">' + dots + "</span>" : "");
      cell.addEventListener("click", selectDay.bind(null, d));
      calGrid.appendChild(cell);
    }
  }

  function selectDay(d) {
    var iso = isoOf(d);
    var list = sessionsOn[iso] || [];
    selectedIso = iso;
    if (d.getMonth() !== view.m || d.getFullYear() !== view.y) { view = { y: d.getFullYear(), m: d.getMonth() }; }
    evCards.forEach(function (ev) {
      var on = list.indexOf(ev) >= 0;
      ev.hidden = !on;
      /* show (and book) the exact date that was picked */
      $(".ev-date-text", ev).textContent = on ? longDate(d) : ev.dataset.firstText;
    });
    $("#ev-filter-text").textContent = "Sessions on " + longDate(d) + ": " + list.length;
    $("#ev-filter").hidden = false;
    $("#ev-none").hidden = list.length > 0;
    drawCalendar();
  }

  function showAll() {
    selectedIso = null;
    evCards.forEach(function (ev) {
      ev.hidden = false;
      $(".ev-date-text", ev).textContent = ev.dataset.firstText;
    });
    $("#ev-filter").hidden = true;
    $("#ev-none").hidden = true;
    drawCalendar();
  }

  function moveMonth(step) {
    var d = new Date(view.y, view.m + step, 1);
    if (d.getFullYear() < firstYear || d.getFullYear() > lastYear) return;
    view = { y: d.getFullYear(), m: d.getMonth() };
    drawCalendar();
  }

  $("#cal-prev").addEventListener("click", function () { moveMonth(-1); });
  $("#cal-next").addEventListener("click", function () { moveMonth(1); });
  monthSelect.addEventListener("change", function () { view.m = +monthSelect.value; drawCalendar(); });
  yearSelect.addEventListener("change", function () { view.y = +yearSelect.value; drawCalendar(); });
  $("#ev-show-all").addEventListener("click", showAll);

  cal.hidden = false;
  drawCalendar();

  function setText(name, value) {
    $$('[data-bk="' + name + '"]', portal).forEach(function (el) { el.textContent = value; });
  }

  function openBooking(ev, opener) {
    bk.ev = ev;
    bk.opener = opener;
    bk.open = true;
    portal.style.setProperty("--c", ev.style.getPropertyValue("--c"));
    var date = $(".ev-date-text", ev).textContent;
    var time = $(".ev-time", ev).textContent;
    setText("cat", $(".tag", ev).textContent);
    setText("title", $(".ev-title", ev).textContent);
    setText("when", date + " · " + time + " · " + $(".ev-place", ev).textContent);
    setText("date", date);
    setText("time", time);

    /* start with an empty form */
    $("#bName").value = "";
    $("#bEmail").value = "";
    $("#bPeople").value = "1";
    $("#bNotes").value = "";
    $("#bOk").checked = false;
    $$(".need input", portal).forEach(function (box) { box.checked = false; box.parentNode.classList.remove("on"); });
    showError($("#bName"), "e-name", false);
    showError($("#bEmail"), "e-email", false);
    showError($("#bOk"), "e-ok", false);
    bkForm.hidden = false;
    bkDone.hidden = true;
    setStep(0, 1);

    portal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { requestAnimationFrame(function () { portal.classList.add("open"); }); });
    setTimeout(function () { $("#bName").focus(); }, still ? 30 : 650);
  }

  function closeBooking() {
    if (!bk.open) return;
    bk.open = false;
    portal.classList.remove("open");
    later(function () {
      portal.hidden = true;
      document.body.style.overflow = "";
      if (bk.opener) bk.opener.focus();
    }, 650);
  }
  $$("[data-close]", portal).forEach(function (btn) { btn.addEventListener("click", closeBooking); });

  function setStep(step, dir) {
    bk.step = step;
    panes.forEach(function (pane, k) {
      pane.hidden = k !== step;
      pane.classList.remove("fwd", "back");
    });
    void panes[step].offsetWidth;
    panes[step].classList.add(dir > 0 ? "fwd" : "back");
    bkSteps.forEach(function (li, k) {
      li.className = k < step ? "done" : k === step ? "now" : "";
      $("span", li).textContent = k < step ? "✓" : k + 1;
      if (k === step) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    $("#bk-back").style.visibility = step ? "visible" : "hidden";
    $("#bk-next-continue").hidden = step === 2;
    $("#bk-next-confirm").hidden = step !== 2;
  }

  $$(".need input", portal).forEach(function (box) {
    box.addEventListener("change", function () { box.parentNode.classList.toggle("on", box.checked); });
  });
  $("#bName").addEventListener("input", function () { showError(this, "e-name", false); });
  $("#bEmail").addEventListener("input", function () { showError(this, "e-email", false); });
  $("#bOk").addEventListener("change", function () { showError(this, "e-ok", false); });
  $("#bk-back").addEventListener("click", function () { setStep(bk.step - 1, -1); });

  $("#bk-next").addEventListener("click", function () {
    var name = $("#bName"), email = $("#bEmail"), ok = $("#bOk");

    if (bk.step === 0) {
      var badName = name.value.trim().length < 2;
      var badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      showError(name, "e-name", badName);
      showError(email, "e-email", badEmail);
      if (badName) { name.focus(); return; }
      if (badEmail) { email.focus(); return; }
    }

    if (bk.step === 2) {
      if (!ok.checked) { showError(ok, "e-ok", true); ok.focus(); return; }
      var people = +$("#bPeople").value;
      updatePlaces(bk.ev, Math.max(0, +bk.ev.dataset.left - people));
      setText("email", email.value.trim());
      setText("ref", "WB-" + Math.random().toString(36).slice(2, 8).toUpperCase());
      bkForm.hidden = true;
      bkDone.hidden = false;
      setTimeout(function () { $("#bk-done-title").focus(); }, 60);
      return;
    }

    if (bk.step === 1) {
      var needs = $$(".need input:checked", portal).map(function (box) { return box.value; });
      var notes = $("#bNotes").value.trim();
      $('[data-sum="name"]').textContent = name.value;
      $('[data-sum="email"]').textContent = email.value;
      $('[data-sum="people"]').textContent = $("#bPeople").value;
      $('[data-sum="needs"]').textContent = needs.join(", ") || $("#no-needs-text").textContent;
      $('[data-sum="notes"]').textContent = notes || $("#no-needs-text").textContent;
    }
    setStep(bk.step + 1, 1);
    setTimeout(function () {
      var first = $(".pane:not([hidden]) input", portal);
      if (first) first.focus();
    }, 60);
  });

  function updatePlaces(ev, left) {
    var line = $("[data-places]", ev);
    ev.dataset.left = left;
    line.textContent = left === 0 ? $("#ev-full-text").textContent : left + (left === 1 ? " place left" : " places left");
    line.classList.toggle("few", left < 5);
    $("button", ev).disabled = left === 0;
  }

  window.addEventListener("keydown", function (e) {
    if (!bk.open) return;
    if (e.key === "Escape") closeBooking();
    else if (e.key === "Tab") trapTab(e, portal);
  });
})();


/* ==========================================================
   CONTACT PAGE: contact form
   ========================================================== */
(function () {
  var form = $("#contact-form");
  if (!form) return; /* not on the Contact page */

  var fields = { name: $("#c-name"), reply: $("#c-reply"), msg: $("#c-msg") };
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("input", function () { showError(fields[key], "ce-" + key, false); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(fields).forEach(function (key) {
      var bad = !fields[key].value.trim();
      showError(fields[key], "ce-" + key, bad);
      if (bad && !firstBad) firstBad = fields[key];
    });
    if (firstBad) { firstBad.focus(); return; }

    var orb = $(".send-orb", form);
    orb.hidden = false;
    setTimeout(function () { orb.hidden = true; }, 1200);
    $("#contact-ok-name").textContent = fields.name.value.trim();
    $("#contact-ok").hidden = false;
    form.reset();
  });
})();

})();

/* ---------- Welcome screen ---------- */
(function () {
"use strict";
var welcome = document.getElementById("welcome");
if (!welcome) return; /* only the home page has a welcome screen */
var root = document.documentElement;
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var left = false;
/* already seen it during this visit (the inline script in index.html decides): skip it */
if (!root.classList.contains("welcome-open")) {
  welcome.remove();
  return;
}
try { sessionStorage.setItem("wbh-welcomed", "1"); } catch (e) {}
function enter() {
  if (left) return;
  left = true;
  welcome.classList.add("is-leaving");
  setTimeout(function () {
    /* the home page only fades in once the welcome screen has fully gone */
    root.classList.remove("welcome-open");
    welcome.remove();
    var hero = document.getElementById("h-hero");
    if (hero) hero.focus({ preventScroll: true });
  }, reduce ? 400 : 1100);
}
/* the welcome screen plays for 3 seconds, then the home page opens by itself */
var timer = setTimeout(enter, 3000);
/* a click or key press skips straight to the home page */
function skip() {
  clearTimeout(timer);
  window.removeEventListener("keydown", skip);
  enter();
}
welcome.addEventListener("click", skip);
window.addEventListener("keydown", skip);
})();
/* Sky background: drifting clouds and stars (restored from the earlier version) */
/*! Canvallax, v1.2.1 (built 2015-11-13) https://github.com/shshaw/Canvallax.js @preserve */
!function(){function a(a,b){return a.zIndex===b.zIndex?0:a.zIndex<b.zIndex?-1:1}function b(){this.width=this.width?this.width:this.image.width,this.height=this.height?this.height:this.image.height}var c=window,d=document,e=d.documentElement,f=d.body,g=c.requestAnimationFrame||c.mozRequestAnimationFrame||c.webkitRequestAnimationFrame||c.msRequestAnimationFrame||c.oRequestAnimationFrame||function(a){c.setTimeout(a,20)},h=function(){},i={tracking:"scroll",trackingInvert:!1,x:0,y:0,damping:1,canvas:void 0,className:"",parent:document.body,elements:void 0,animating:!0,fullscreen:!0,preRender:h,postRender:h},j=!1,k=0,l=0,m=function(){k=e.scrollLeft||f.scrollLeft,l=e.scrollTop||f.scrollTop},n=!1,o=0,p=0,q=function(a){o=a.touches?a.touches[0].clientX:a.clientX,p=a.touches?a.touches[0].clientY:a.clientY};if(!c.CanvasRenderingContext2D)return c.Canvallax=function(){return!1};c.Canvallax=function s(a){if(!(this instanceof s))return new s(a);var b=this;return s.extend(this,i,a),b.canvas=b.canvas||d.createElement("canvas"),b.canvas.className+=" canvallax "+b.className,b.parent.insertBefore(b.canvas,b.parent.firstChild),b.fullscreen?(b.resizeFullscreen(),c.addEventListener("resize",b.resizeFullscreen.bind(b))):b.resize(b.width,b.height),b.ctx=b.canvas.getContext("2d"),b.elements=[],a&&a.elements&&b.addElements(a.elements),b.damping=!b.damping||b.damping<1?1:b.damping,b.render(),b},Canvallax.prototype={_x:0,_y:0,add:function(b){for(var c=b.length?b:arguments,d=c.length,e=0;d>e;e++)this.elements.push(c[e]);return this.elements.sort(a),this},remove:function(a){var b=this.elements.indexOf(a);return b>-1&&this.elements.splice(b,1),this},render:function(){var a=this,b=0,d=a.elements.length,e=0,f=0,h=a.fullscreen||"pointer"!==a.tracking;for(a.animating&&(a.animating=g(a.render.bind(a))),a.tracking&&("scroll"===a.tracking?(j||(j=!0,m(),c.addEventListener("scroll",m),c.addEventListener("touchmove",m)),a.x=k,a.y=l):"pointer"===a.tracking&&(n||(n=!0,c.addEventListener("mousemove",q),c.addEventListener("touchmove",q)),h||(e=a.canvas.offsetLeft,f=a.canvas.offsetTop,h=o>=e&&o<=e+a.width&&p>=f&&p<=f+a.height),h&&(a.x=-o+e,a.y=-p+f)),a.x=!h||a.trackingInvert!==!0&&"invertx"!==a.trackingInvert?a.x:-a.x,a.y=!h||a.trackingInvert!==!0&&"inverty"!==a.trackingInvert?a.y:-a.y),a._x+=(-a.x-a._x)/a.damping,a._y+=(-a.y-a._y)/a.damping,a.ctx.clearRect(0,0,a.width,a.height),a.preRender(a.ctx,a);d>b;b++)a.ctx.save(),a.elements[b]._render(a.ctx,a),a.ctx.restore();return a.postRender(a.ctx,a),this},resize:function(a,b){return this.width=this.canvas.width=a,this.height=this.canvas.height=b,this},resizeFullscreen:function(){return this.resize(c.innerWidth,c.innerHeight)},play:function(){return this.animating=!0,this.render()},pause:function(){return this.animating=!1,this}},Canvallax.createElement=function(){function a(a){var c=b(a);return a._pointCache&&a._pointChecksum===c||(a._pointCache=a.getTransformPoint(),a._pointChecksum=c),a._pointCache}function b(a){return[a.transformOrigin,a.x,a.y,a.width,a.height,a.size].join(" ")}var c=Math.PI/180,d={x:0,y:0,distance:1,fixed:!1,opacity:1,fill:!1,stroke:!1,lineWidth:!1,transformOrigin:"center center",scale:1,rotation:0,preRender:h,render:h,postRender:h,init:h,crop:!1,getTransformPoint:function(){var a=this,b=a.transformOrigin.split(" "),c={x:a.x,y:a.y};return"center"===b[0]?c.x+=a.width?a.width/2:a.size:"right"===b[0]&&(c.x+=a.width?a.width:2*a.size),"center"===b[1]?c.y+=a.height?a.height/2:a.size:"bottom"===b[1]&&(c.y+=a.height?a.height:2*a.size),c},_render:function(b,d){var e=this,f=e.distance||1,g=d._x,h=d._y,i=a(e);return e.preRender.call(e,b,d),e.blend&&(d.ctx.globalCompositeOperation=e.blend),d.ctx.globalAlpha=e.opacity,d.ctx.translate(i.x,i.y),e.scale===!1?(g*=f,h*=f):d.ctx.scale(f,f),e.fixed||d.ctx.translate(g,h),e.scale!==!1&&d.ctx.scale(e.scale,e.scale),e.rotation&&d.ctx.rotate(e.rotation*c),d.ctx.translate(-i.x,-i.y),e.crop&&(b.beginPath(),"function"==typeof e.crop?e.crop.call(e,b,d):b.rect(e.crop.x,e.crop.y,e.crop.width,e.crop.height),b.clip(),b.closePath()),e.outline&&(b.beginPath(),b.rect(e.x,e.y,e.width||2*e.size,e.height||2*e.size),b.closePath(),b.strokeStyle=e.outline,b.stroke()),e.render.call(e,b,d),this.fill&&(b.fillStyle=this.fill,b.fill()),this.stroke&&(this.lineWidth&&(b.lineWidth=this.lineWidth),b.strokeStyle=this.stroke,b.stroke()),e.postRender.call(e,b,d),e},clone:function(a){var a=Canvallax.extend({},this,a);return new this.constructor(a)}};return function(a){function b(a){return this instanceof b?(Canvallax.extend(this,a),this.init.apply(this,arguments),this):new b(a)}return b.prototype=Canvallax.extend({},d,a),b.prototype.constructor=b,b.clone=b.prototype.clone,b}}(),Canvallax.extend=function(a){a=a||{};var b=arguments.length,c=1;for(1===arguments.length&&(a=this,c=0);b>c;c++)if(arguments[c])for(var d in arguments[c])arguments[c].hasOwnProperty(d)&&(a[d]=arguments[c][d]);return a};var r=2*Math.PI;Canvallax.Circle=Canvallax.createElement({size:20,render:function(a){a.beginPath(),a.arc(this.x+this.size,this.y+this.size,this.size,0,r),a.closePath()}}),Canvallax.Element=Canvallax.createElement(),Canvallax.Image=Canvallax.createElement({src:null,image:null,width:null,height:null,init:function(a){this.image=this.image&&1===this.image.nodeType?this.image:a&&1===a.nodeType?a:new Image,b.bind(this)(),this.image.onload=b.bind(this),this.image.src=this.image.src||a.src||a},render:function(a){this.image&&a.drawImage(this.image,this.x,this.y,this.width,this.height)}});var r=2*Math.PI;Canvallax.Polygon=Canvallax.createElement({sides:6,size:20,render:function(a){var b=this.sides;for(a.translate(this.x+this.size,this.y+this.size),a.beginPath(),a.moveTo(this.size,0);b--;)a.lineTo(this.size*Math.cos(b*r/this.sides),this.size*Math.sin(b*r/this.sides));a.closePath()}}),Canvallax.Rectangle=Canvallax.createElement({width:100,height:100,render:function(a){a.beginPath(),a.rect(this.x,this.y,this.width,this.height),a.closePath()}})}();
(function () {
"use strict";
if (!window.Canvallax || !window.CanvasRenderingContext2D) return;

var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* The page content is already in index.html, so the sky can start straight away */
function whenReady(fn) {
  fn();
}

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

function bestCandidateSampler(width, height, numCandidates) {
  var samples = [];

  function findDistance(a, b) {
    var dx = a[0] - b[0],
        dy = a[1] - b[1];
    return dx * dx + dy * dy;
  }

  function findClosest(c) {
    var i = samples.length,
        sample,
        closest,
        distance,
        closestDistance;

    while (i--) {
      sample = samples[i];
      distance = findDistance(sample, c);
      if (!closestDistance || distance < closestDistance) {
        closest = sample;
        closestDistance = distance;
      }
    }
    return closest;
  }

  return function getSample() {
    var bestCandidate,
        bestDistance = 0,
        i = 0,
        c, d;

    c = [Math.random() * width, Math.random() * height];

    if (samples.length < 1) {
      bestCandidate = c;
    } else {
      for (; i < numCandidates; i++) {
        c = [Math.random() * width, Math.random() * height];
        d = findDistance(findClosest(c), c);
        if (d > bestDistance) {
          bestDistance = d;
          bestCandidate = c;
        }
      }
    }

    samples.push(bestCandidate);
    return bestCandidate;
  };
}

function randomizedCloud(image) {
  var canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d"),
      width = canvas.width = randomRange(400, 700),
      height = canvas.height = randomRange(200, 260),
      w = image.width,
      h = image.height,
      halfw = w / 2,
      halfh = h / 2,
      i = Math.ceil(randomRange(20, 90)),
      randScale,
      maxScale = 2.5,
      fullPi = Math.PI / 2;

  while (i--) {
    randScale = randomRange(0.4, maxScale);
    ctx.globalAlpha = Math.random() - 0.2;
    ctx.translate(randomRange(halfw, width - (w * maxScale * 1.3)), randomRange(halfh + halfh / 4, height - (h * maxScale)));
    ctx.scale(randScale, randomRange(randScale - 0.3, randScale));
    ctx.translate(halfw, halfh);
    ctx.rotate(randomRange(0, fullPi));
    ctx.drawImage(image, -halfw, -halfh);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return canvas;
}

function wrapY(ctx, can) {
  var h = this.height || this.size * 2 || 0,
      span = can.height + h + 100,
      top = this.y + (this.distance || 1) * can._y;
  if (top < -h - 50) this.y += span;
  else if (top > can.height + 50) this.y -= span;
}

whenReady(function () {
  var can = window.Canvallax({
    className: "bg-canvas",
    damping: 40,
    animating: !reduce
  });

  if (reduce) {
       window.addEventListener("resize", function () {
      can.render();
    });
  }

  var width = document.body.clientWidth,
      height = document.body.clientHeight,
      origHeight = height;

  /* Dawn-to-night sky: each page has its own time of day, set by
     data-sky="..." on its section (copied to <body> while you are there) (0 = dawn ... 1 = night).
     Each stop: [time of day, [top, middle, bottom colour], star strength, cloud strength] */
  var SKY = [
    [0.00, ["#8fa6d8", "#f2b6b0", "#fde3c0"], 0.55, 0.9],  /* dawn: front page */
    [0.25, ["#4f93c8", "#a9d3ea", "#e7f5f3"], 0.08, 1],    /* morning: services */
    [0.45, ["#07588a", "#5a9cc4", "#e1f6f4"], 0,    1],    /* midday: events */
    [0.72, ["#2f3f7a", "#d9776b", "#f5c27a"], 0.25, 0.85], /* sunset: stories */
    [1.00, ["#070d24", "#14224a", "#2b3c6e"], 1,    0.35]  /* night: contact */
  ];
  function hexToRgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  SKY.forEach(function (k) { k[1] = k[1].map(hexToRgb); });
  function mix(a, b, t) { return a + (b - a) * t; }
  function skyAt(p) {
    var i = 0;
    while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
    var A = SKY[i], B = SKY[i + 1],
        t = Math.min(1, Math.max(0, (p - A[0]) / (B[0] - A[0])));
    t = t * t * (3 - 2 * t); /* ease between stops */
    return {
      cols: A[1].map(function (c, n) {
        return "rgb(" + c.map(function (v, k) { return Math.round(mix(v, B[1][n][k], t)); }).join(",") + ")";
      }),
      stars: mix(A[2], B[2], t),
      clouds: mix(A[3], B[3], t)
    };
  }
  var skyTarget = Math.min(1, Math.max(0, parseFloat(document.body.dataset.sky) || 0));
  var skyP = skyTarget, sky = skyAt(skyP);
  if (reduce) {
    /* no animation loop: redraw once whenever the page scrolls */
    window.addEventListener("scroll", function () { can.render(); }, { passive: true });
  }

  can.add(window.Canvallax.Rectangle({
    width: width * 1.5,
    height: height * 1.1,
    zIndex: 1,
    fixed: true,
    preRender: function (ctx, c) {
      skyTarget = Math.min(1, Math.max(0, parseFloat(document.body.dataset.sky) || 0)); /* changes as you scroll */
      skyP += (skyTarget - skyP) * (reduce ? 1 : 0.06); /* glide gently to the new colours */
      sky = skyAt(skyP);
      var g = ctx.createLinearGradient(0, 0, 0, c.height);
      g.addColorStop(0, sky.cols[0]);
      g.addColorStop(0.55, sky.cols[1]);
      g.addColorStop(1, sky.cols[2]);
      this.fill = g;
      this.width = c.width * 1.5;
      this.height = c.height * 1.1;
    }
  }));

  var stars = [];
  for (var s = 0; s < 300; s++) {
    stars.push(window.Canvallax.Circle({
      x: Math.random() * width,
      y: Math.random() * height * 0.9,
      distance: randomRange(0.1, 0.3),
      size: 4,
      fill: "#FFF",
      twinkle: randomRange(0.5, 1),
      preRender: function (ctx, c) {
        wrapY.call(this, ctx, c);
        this.opacity = sky.stars * this.twinkle; /* stars show at dawn and night */
      }
    }));
  }
  can.add(stars);

  window.addEventListener("resize", function () {
    var newHeight = document.body.clientHeight,
        max = document.body.clientWidth,
        heightScale = newHeight / origHeight,
        i = can.elements.length;

    while (i--) {
      can.elements[i].maxX = max;
      can.elements[i].origY = can.elements[i].origY || can.elements[i].y;
      can.elements[i].y = can.elements[i].origY * heightScale;
    }
  });

  var getCandidate = bestCandidateSampler(width, height, 10),
      cloudCount = Math.min(40, Math.floor((width * height) / (510 * 260))),
      cloudImg = new Image();

  cloudImg.addEventListener("load", function () {
    var i = cloudCount, rand, pos, tex;

    while (i--) {
      rand = randomRange(0.4, 1.2);
      pos = getCandidate();
      tex = randomizedCloud(cloudImg);

      can.add(window.Canvallax.Image({
        image: tex,
        width: tex.width,
        height: tex.height,
        zIndex: rand * 13,
        x: pos[0],
        y: pos[1],
        baseOpacity: rand < 0.8 ? 0.8 : rand,
        distance: rand,
        maxX: width,
        speed: rand * randomRange(0.2, 0.4),
        preRender: function (ctx, c) {
          wrapY.call(this, ctx, c);
          this.opacity = this.baseOpacity * sky.clouds; /* clouds dim at night */
        },
        postRender: function () {
          this.x = (this.x * this.distance) > -this.width ? this.x - this.speed : this.maxX + (this.width * 2);
        }
      }));
    }

    can.render();
  });

  cloudImg.src = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEYAAABGCAMAAABG8BK2AAAAYFBMVEX///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8GYpHzAAAAIHRSTlMAAwcLDxIWGh8kKzI5QEhPVl9qc3uEi5Sdpa64wcrV4c6KdP8AAAOeSURBVHgBndQJkvM8DoNhS+nv/ieONBH8FIs1nb83ZLfF1wBFZ17vNMZ8fPz79/GY46Xre8F85kRzzhdk/A2TOpSARpF/g0mdaI8XZjg47leA32Jo3wbEooNE/SFGrPOAiPxC+xaDAxBTxQqFoW8wGGof89E4j8nQUceo621h/KY8GuXx4Mg10vRZlPd55JCEnXlIQX7cE8pNp8Dob4oY8LjZTny8QEMo2o2hSqT5YImxchVNbpgZ3oVR4xVUgOlGS5fFKCPSWDY4Yu1xIKyEEqLfE0UUKcoJ9MFVsAhnaOpEGW4gyxFyLitOeRhZO8NJur1hKpWWCV03oaG9yYcYXvD7UPbetVOMNwqlWH6/b7sp29G1Z5g6LFGaY9uYB2A6M7evtVco3U3M1CCopOlNY8Q7cdZahxIMTpv7meR2NghWDqdu8MTZzwMqN+RaBkmdUgf7wMfN1d1cNSAFMdhQ3tLXu2STuclylwYL5QYhsGyLz499bcgxK1F5SmumvaoRrIwSjYutaGbVZIgze6wegLO6i8MD2kJ1N1cYKAUXTLnRWxtnYrMONWRRD+EsA3utw4mnKxNCZRgplK5T05ycvaaZCmtAOEKl+p4ge70k06mcdrQoPgGpbY1EboNyY7/ZHVsfK1BLhBAdCA5MGd719b0gUOJmg9vc5hf3E+K2y1EQDnCjxoGs3t84WiA6zI253rVy6MRnSKNxJtQcRY3xL90MkN6DYGZHI3zBMaF1NcoUQ3Oll+9RBqHb1uIzSTmv9LtQOJbC7Ci/fRsivh0+sBrYwix3GKe8No5yHJTDaZqhqOp8KC6BdmXrFKFaXUUWk7uCLsRPbuAZrmsPjCANBKChIZj/97IBzSJq3pgpymiYRmnxMLG9YbinUGCk5rxbUhJDy/yH+C5U3wP1FQWDL5AtWpNQm0IRz/ys+psCTSKuCObTjY3KhLoCrbUY7ZgIqHRXrTSFHxwfFjcM1fWF8devtJPK2XtM6nAOpcrCXDlVR967qRi6XOY78NJsi95gcsJynMXF2k6gAFFhVFGLz0loz5u0HGoEGF6qOoVgC6cOB6iBb0Ixue66p+p8F+v17VkhUTqGXP6pVptC8JU07z0Ga5VqjmUpvBvuC8wpej4bJiXK+ZHnazfXyfUSipxPVJQvMTjppUKlFUVvv8PIVftrSIRD+Q6DQ7a47wzE9xjaYJk1Fty1v8CYauOLm+fv3Cikjv4lBqVCAP6n/gfZhdXQlm1mfwAAAABJRU5ErkJggg==";
});
})();
