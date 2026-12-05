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


/* ---------- Scrolling to a section ---------- */
function goTo(id) {
  var section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  later(function () {
    var heading = section.querySelector("h1, h2");
    if (heading) heading.focus({ preventScroll: true });
  }, 800);
}

$$("[data-goto]").forEach(function (el) {
  el.addEventListener("click", function (e) {
    e.preventDefault();
    goTo(el.dataset.goto);
  });
});


/* ---------- Bigger text button (remembered between visits) ---------- */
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

/* Links to a section (mobile menu, footer) scroll smoothly instead of jumping */
$$('a[href^="#"]').forEach(function (link) {
  var section = document.getElementById(link.getAttribute("href").slice(1));
  if (!section || !section.hasAttribute("data-world")) return;
  link.addEventListener("click", function (e) {
    e.preventDefault();
    if (menuOpen) setMenu(false);
    goTo(section.id);
  });
});


/* ---------- Header, nav tabs, accent colour and fade-in as you scroll ---------- */
var header = $("header.site");
var worlds = $$("[data-world]");
var tabs = $(".nav-tabs");
var tabInputs = $$(".nav-tab-input");

function setActive(i) {
  tabs.classList.toggle("nav-tabs-idle", i === 0);
  tabs.style.setProperty("--active", Math.max(0, i - 1));
  tabInputs.forEach(function (radio, k) { radio.checked = k === i - 1; });
  html.style.setProperty("--accent", worlds[i].dataset.accent);
}
setActive(0);

if ("IntersectionObserver" in window) {
  var activeWatch = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) setActive(worlds.indexOf(en.target)); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  var enterWatch = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("entered"); enterWatch.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  worlds.forEach(function (w) { activeWatch.observe(w); enterWatch.observe(w); });
} else {
  worlds.forEach(function (w) { w.classList.add("entered"); });
}

/* Progress bar along the top */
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


/* ---------- 01 Services: search, topic chips and the turning ring ---------- */
var ring = $("#svc-ring");
var cards = $$(".svc-ring-card", ring);
var search = $("#q");
var chips = $$(".chip");
var topic = "all";
var spin = { rot: 0, target: null, hold: false, manual: 0 };
var shownCards = cards.slice();
var morphTimer;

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

search.addEventListener("input", filterServices);
chips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    topic = chip.dataset.cat;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip); });
    filterServices();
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


/* ---------- Service details pop-up (grows out of the card) ---------- */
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

function closeService(instant) {
  var box = openDive, card = diveOpener;
  if (!box) return;
  openDive = null;
  function done() {
    box.hidden = true;
    clearPlace(box);
    document.body.style.overflow = "";
  }
  if (instant) { box.classList.remove("full"); done(); return; }
  placeOver(box, card);
  box.classList.remove("full");
  later(function () { done(); card.focus(); }, 550);
}

$$(".dive").forEach(function (box) {
  $$("[data-close]", box).forEach(function (btn) {
    btn.addEventListener("click", function () { closeService(false); });
  });
  $("[data-ask]", box).addEventListener("click", function () {
    closeService(true);
    setTimeout(function () { goTo("reach"); }, 450);
  });
});


/* ---------- 02 Events: the week calendar ---------- */
var cal = $("#calendar");
var evCards = $$(".ev-card");
var DAY_MS = 864e5;

function parseDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
function isoDate(d) {
  return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
}
function fmt(d, opts) { return d.toLocaleDateString("en-GB", opts); }
function longDate(d) { return fmt(d, { weekday: "long", day: "numeric", month: "long" }); }
function shortDate(d) { return fmt(d, { weekday: "short", day: "numeric", month: "short" }); }

var calStart = parseDate(cal.dataset.start);
var dayCount = +cal.dataset.days;
var days = [];
for (var i = 0; i < dayCount; i++) {
  days.push(new Date(calStart.getFullYear(), calStart.getMonth(), calStart.getDate() + i));
}
var today = new Date(); today.setHours(0, 0, 0, 0);
var todayIndex = Math.round((today - calStart) / DAY_MS);

function eventsOn(i) {
  var iso = isoDate(days[i]);
  return evCards.filter(function (ev) { return ev.dataset.date === iso; });
}
function firstWithEvents(from, to) {
  for (var k = from; k < to; k++) if (eventsOn(k).length) return k;
  return from;
}

/* month drop-down */
var monthSelect = $("#mc-month");
var months = [];
days.forEach(function (d, k) {
  var key = d.getFullYear() * 12 + d.getMonth();
  if (!months.some(function (m) { return m.key === key; })) {
    months.push({ key: key, first: k });
    var opt = document.createElement("option");
    opt.value = key;
    opt.textContent = fmt(d, { month: "short", year: "numeric" });
    monthSelect.appendChild(opt);
  }
});
monthSelect.addEventListener("change", function () {
  var m = months.findIndex(function (x) { return x.key == monthSelect.value; });
  var end = m + 1 < months.length ? months[m + 1].first : dayCount;
  selectDay(firstWithEvents(months[m].first, end));
});

/* week buttons */
var weeks = Math.ceil(dayCount / 7);
var selected = firstWithEvents(Math.max(0, Math.min(todayIndex, dayCount - 1)), dayCount);
function goWeek(w) { selectDay(firstWithEvents(w * 7, Math.min(dayCount, w * 7 + 7))); }
$("#mc-prev").addEventListener("click", function () { goWeek(Math.floor(selected / 7) - 1); });
$("#mc-next").addEventListener("click", function () { goWeek(Math.floor(selected / 7) + 1); });

var nextWithEvents = -1;
$("#ev-next-btn").addEventListener("click", function () { if (nextWithEvents >= 0) selectDay(nextWithEvents); });

function selectDay(n) {
  selected = n;
  var week = Math.floor(n / 7);
  var dayBox = $("#mc-days"), dotBox = $("#mc-dots");
  dayBox.innerHTML = "";
  $$(".mc-dot", dotBox).forEach(function (dot) { dot.remove(); });

  for (var f = week * 7; f < Math.min(dayCount, week * 7 + 7); f++) {
    var count = eventsOn(f).length;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mc-day" + (f === n ? " mc-day-active" : "") + (count ? "" : " mc-day-empty");
    btn.setAttribute("aria-pressed", f === n);
    btn.setAttribute("aria-label", longDate(days[f]) + ", " +
      (count ? count + " event" + (count > 1 ? "s" : "") : "no events"));
    btn.innerHTML = '<span class="mc-day-number">' + days[f].getDate() + '</span><span class="mc-day-name">' +
      (f === todayIndex ? "Today" : fmt(days[f], { weekday: "short" })) + "</span>";
    btn.addEventListener("click", selectDay.bind(null, f));
    dayBox.appendChild(btn);

    var dot = document.createElement("span");
    dot.className = "mc-dot" + (f === n ? " mc-dot-active" : count ? " mc-dot-has" : "");
    dotBox.appendChild(dot);
  }

  var weekDays = days.slice(week * 7, Math.min(dayCount, week * 7 + 7));
  $("#mc-week-label").textContent = fmt(weekDays[0], { day: "numeric", month: "short" }) + " – " +
    fmt(weekDays[weekDays.length - 1], { day: "numeric", month: "short" });
  $("#mc-prev").disabled = week === 0;
  $("#mc-next").disabled = week >= weeks - 1;
  monthSelect.value = days[n].getFullYear() * 12 + days[n].getMonth();

  var todays = eventsOn(n);
  $("#mc-info-text").textContent = (todays.length ? todays.length + " event" + (todays.length > 1 ? "s" : "") : "Nothing on") +
    " • " + shortDate(days[n]);
  $("#ev-day-h").textContent = longDate(days[n]);

  evCards.forEach(function (ev) { ev.hidden = true; });
  todays.forEach(function (ev, k) {
    ev.hidden = false;
    ev.style.setProperty("--i", k);
    ev.classList.remove("pop"); void ev.offsetWidth; ev.classList.add("pop"); /* replay the pop-in */
  });

  nextWithEvents = -1;
  for (var g = n + 1; g < dayCount; g++) if (eventsOn(g).length) { nextWithEvents = g; break; }
  $("#ev-empty").hidden = todays.length > 0;
  $("#ev-next-btn").hidden = nextWithEvents < 0;
  if (nextWithEvents >= 0) $("#ev-next-date").textContent = shortDate(days[nextWithEvents]);
}

cal.hidden = false;
selectDay(selected);

/* little number on the Events tab: sessions in the next 7 days */
var soon = evCards.filter(function (ev) {
  var d = parseDate(ev.dataset.date);
  return d >= today && d - today < 7 * DAY_MS;
}).length;
if (soon > 0) {
  var badge = $(".nav-tab-badge"), badgeText = badge.nextElementSibling;
  badge.textContent = soon;
  badgeText.textContent = ", " + soon + " events this week";
  badge.hidden = badgeText.hidden = false;
}


/* ---------- Booking pop-up ---------- */
var portal = $("#booking");
var bkForm = $("#bk-form");
var bkDone = $("#bk-done");
var bkSteps = $$(".bk-steps li", portal);
var panes = $$(".pane", portal);
var bk = { ev: null, opener: null, step: 0, open: false };

evCards.forEach(function (ev) {
  ev.dataset.left = ev.dataset.spaces;
  $("button", ev).addEventListener("click", function (e) { openBooking(ev, e.currentTarget); });
});

function setText(name, value) {
  $$('[data-bk="' + name + '"]', portal).forEach(function (el) { el.textContent = value; });
}
function showError(input, errorId, on) {
  $("#" + errorId).hidden = !on;
  input.setAttribute("aria-invalid", on);
  if (on) input.setAttribute("aria-describedby", errorId);
  else input.removeAttribute("aria-describedby");
}

function openBooking(ev, opener) {
  var info = $(".ev-info p", ev).textContent.split(" · ");
  bk.ev = ev;
  bk.opener = opener;
  bk.open = true;
  portal.style.setProperty("--c", ev.style.getPropertyValue("--c"));
  setText("cat", $(".tag", ev).textContent);
  setText("title", $("h4", ev).textContent);
  setText("when", info.join(" · "));
  setText("date", info[0]);
  setText("time", info[1]);

  /* start with an empty form */
  $("#bName").value = "";
  $("#bEmail").value = "";
  $("#bPeople").value = "1";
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
    $('[data-sum="name"]').textContent = name.value;
    $('[data-sum="email"]').textContent = email.value;
    $('[data-sum="people"]').textContent = $("#bPeople").value;
    $('[data-sum="needs"]').textContent = needs.join(", ") || $("#no-needs-text").textContent;
  }
  setStep(bk.step + 1, 1);
  setTimeout(function () {
    var first = $(".pane:not([hidden]) input", portal);
    if (first) first.focus();
  }, 60);
});

function updatePlaces(ev, left) {
  var total = +ev.dataset.spaces;
  var line = $("[data-places]", ev);
  ev.dataset.left = left;
  $(".spaces", ev).setAttribute("aria-label", left + " of " + total + " places left");
  $(".spaces span", ev).style.width = (left / total) * 100 + "%";
  line.textContent = left === 0 ? $("#ev-full-text").textContent : left + " places left";
  line.classList.toggle("few", left < 5);
  $("button", ev).disabled = left === 0;
}


/* ---------- 04 Contact form ---------- */
var form = $("#contact-form");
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


/* ---------- Escape and Tab inside pop-ups ---------- */
window.addEventListener("keydown", function (e) {
  var box = bk.open ? portal : openDive;
  if (e.key === "Escape") {
    if (bk.open) closeBooking();
    else if (openDive) closeService(false);
    else if (menuOpen) { setMenu(false); burger.focus(); }
  } else if (e.key === "Tab" && box) {
    trapTab(e, box);
  }
});

})();

/* ---------- Welcome screen ---------- */
(function () {
"use strict";
var welcome = document.getElementById("welcome");
if (!welcome) return;
var root = document.documentElement;
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var left = false;
root.classList.add("welcome-open");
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
/* the welcome screen plays for 6 seconds, then the home page opens by itself */
var timer = setTimeout(enter, 6000);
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

  /* Dawn-to-dusk sky: the colours follow how far down the page you are.
     Each stop: [scroll position, [top, middle, bottom colour], star strength, cloud strength] */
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
  var skyTarget = 0;
  function readScroll() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    skyTarget = Math.min(1, Math.max(0, window.scrollY / max));
  }
  readScroll();
  var skyP = skyTarget, sky = skyAt(skyP);
  window.addEventListener("scroll", readScroll, { passive: true });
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
