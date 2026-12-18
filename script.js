/* Where a step counts as "being read": the middle of the screen on
   desktop; on phones, the lower part, below the pinned figure. */
const IS_MOBILE = window.matchMedia("(max-width: 800px)").matches;
const STEP_BAND = IS_MOBILE ? "-60% 0px -10% 0px" : "-35% 0px -35% 0px";


/* ==========================================================
   SCROLL REVEALS
   ========================================================== */

const revealElements =
  document.querySelectorAll(".reveal");


const revealObserver =
  new IntersectionObserver(
    (entries) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {

          entry.target.classList.add("visible");

        }

      });

    },

    {
      threshold: 0.18
    }
  );


revealElements.forEach((element) => {

  revealObserver.observe(element);

});



/* ==========================================================
   GENERIC LAYERED SCROLLYTELLING ENGINE

   Powers every .layered-scrolly section: the CO2 trace, the
   temperature trace (+ mirror + shade), and both bar-chart
   asymmetry reveals. Each .scroll-step declares which named
   layers should be visible via data-show="a,b,c"; matching
   elements (SVG paths, bar fills, bar values, labels — anything
   with a data-layer attribute) get a "visible" class toggled on.
   ========================================================== */

function initLayeredScrolly(section) {

  const steps =
    section.querySelectorAll(
      ".scroll-step[data-step]"
    );


  const layers =
    section.querySelectorAll(
      "[data-layer]"
    );


  const caption =
    section.querySelector(
      "[data-caption]"
    );


  if (!steps.length) {

    return;

  }


  // prep any SVG paths that should "draw" via stroke-dashoffset
  section
    .querySelectorAll(".draw-path")
    .forEach((path) => {

      if (typeof path.getTotalLength === "function") {

        const length =
          path.getTotalLength();


        path.style.setProperty(
          "--len",
          length
        );

      }

    });



  function setStep(index, showList, captionText) {

    steps.forEach((step) => {

      step.classList.remove("active");

    });


    const current =
      section.querySelector(
        `[data-step="${index}"]`
      );


    if (current) {

      current.classList.add("active");

    }



    layers.forEach((layer) => {

      const name =
        layer.dataset.layer;


      layer.classList.toggle(
        "visible",
        showList.includes(name)
      );

    });



    if (caption && captionText) {

      caption.textContent = captionText;

    }

  }



  const stepObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            const index =
              entry.target.dataset.step;


            const showList =
              (entry.target.dataset.show || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);


            const captionText =
              entry.target.dataset.captionText;


            setStep(index, showList, captionText);

          }

        });

      },

      {
        rootMargin:
          STEP_BAND,

        threshold: 0
      }
    );


  steps.forEach((step) => {

    stepObserver.observe(step);

  });



  // initial state
  const first = steps[0];

  setStep(
    first.dataset.step,
    (first.dataset.show || "").split(",").map((s) => s.trim()).filter(Boolean),
    first.dataset.captionText
  );

}



document
  .querySelectorAll(".layered-scrolly")
  .forEach((section) => {

    initLayeredScrolly(section);

  });



/* ==========================================================
   PLAIN SCROLL-STEP FOCUS (for sections like the TCRE scrolly
   that don't drive a diagram, just want the "active" highlight)
   ========================================================== */

document
  .querySelectorAll(".scrolly:not(.layered-scrolly) .scroll-step")
  .forEach((step) => {

    const observer =
      new IntersectionObserver(
        (entries) => {

          entries.forEach((entry) => {

            entry.target.classList.toggle(
              "active",
              entry.isIntersecting
            );

          });

        },

        {
          rootMargin:
            STEP_BAND,

          threshold: 0
        }
      );


    observer.observe(step);

  });



/* ==========================================================
   TYPEWRITER — research question
   ========================================================== */

function initTypewriter(el) {

  const text =
    el.textContent.trim();


  const words =
    text.split(/\s+/);


  el.innerHTML =
    words
      .map(
        (word, i) =>
          `<span class="word" style="animation-delay:${i * 0.09}s">${word}</span>`
      )
      .join(" ");


  const observer =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          if (entry.isIntersecting) {

            el.classList.add("started");

            observer.disconnect();

          }

        });

      },

      {
        threshold: 0.4
      }
    );


  observer.observe(el);

}



const researchQuestion =
  document.getElementById("researchQuestion");


if (researchQuestion) {

  initTypewriter(researchQuestion);

}



/* ==========================================================
   GLOSSARY — chip visibility + panel toggle + term triggers
   ========================================================== */

const glossaryZone =
  document.querySelector(".glossary-zone");


const glossaryChip =
  document.getElementById("glossaryChip");


const glossaryPanel =
  document.getElementById("glossaryPanel");


const glossaryClose =
  document.getElementById("glossaryClose");



if (glossaryZone && glossaryChip) {

  const zoneObserver =
    new IntersectionObserver(
      (entries) => {

        entries.forEach((entry) => {

          glossaryChip.classList.toggle(
            "visible",
            entry.isIntersecting
          );

        });

      },

      {
        threshold: 0.02
      }
    );


  zoneObserver.observe(glossaryZone);

}



function openGlossary(highlightTerm) {

  glossaryPanel.classList.add("open");

  glossaryChip.setAttribute("aria-expanded", "true");


  document
    .querySelectorAll(".glossary-list > div")
    .forEach((entry) => {

      const match =
        highlightTerm &&
        entry.dataset.termDef === highlightTerm;


      entry.classList.toggle("highlight", Boolean(match));


      if (match) {

        entry.scrollIntoView({
          block: "nearest",
          behavior: "smooth"
        });

      }

    });

}


function closeGlossary() {

  glossaryPanel.classList.remove("open");

  glossaryChip.setAttribute("aria-expanded", "false");

}



if (glossaryChip && glossaryPanel) {

  glossaryChip.addEventListener("click", () => {

    if (glossaryPanel.classList.contains("open")) {

      closeGlossary();

    } else {

      openGlossary(null);

    }

  });


  glossaryClose.addEventListener("click", closeGlossary);


  document
    .querySelectorAll(".term")
    .forEach((term) => {

      term.addEventListener("click", () => {

        openGlossary(term.dataset.term);

      });

    });

}



/* ==========================================================
   UPGRADES
   ========================================================== */

{

  const reduceMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* ---------- reading progress ---------- */

  const progressFill = document.getElementById("progressFill");

  function updateProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    if (progressFill) progressFill.style.transform = `scaleX(${p})`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();


  /* ---------- count-up numbers ---------- */

  function formatNumber(v, dec) {
    const s = Math.abs(v).toFixed(dec);
    return v < 0 ? "−" + s : s;
  }

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || "0", 10);
    if (reduceMotion) { el.textContent = formatNumber(target, dec); return; }

    const start = performance.now();
    const dur = 1200;

    function tick(now) {
      const k = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = formatNumber(target * eased, dec);
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  document.querySelectorAll("[data-count]").forEach((el) => {
    countObserver.observe(el);
  });


  /* ---------- TCRE bars grow when the section arrives ---------- */

  const tcreSection = document.querySelector(".tcre-scrolly");

  if (tcreSection) {
    const tcreObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          tcreSection.classList.add("in-view");
          tcreObserver.disconnect();
        }
      });
    }, { rootMargin: "0px 0px -40% 0px", threshold: 0 });
    tcreObserver.observe(tcreSection);
  }

}



/* ==========================================================
   AUTO-PLAY — moves through the story at a reading pace.
   Pauses on any scroll, swipe or key press by the reader.
   ========================================================== */

{

  const chip = document.getElementById("autoplayChip");
  const startBtn = document.getElementById("playStart");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stops = Array.from(
    document.querySelectorAll(
      "main > section.panel, main > section.content-panel, .glossary-zone > section.content-panel, .scroll-step, main > footer"
    )
  );

  let playing = false;
  let timer = null;
  let anim = null;
  let index = 0;

  function wordsIn(el) {
    return (el.innerText || "").trim().split(/\s+/).filter(Boolean).length;
  }

  // about 200 words a minute, plus time to look at the figure
  function readTime(el) {
    const base = el.classList.contains("scroll-step") ? 2500 : 2000;
    return Math.min(28000, Math.max(3500, base + wordsIn(el) * 300));
  }

  // where the page should sit so this stop is the one being read
  function targetY(el) {
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const vh = window.innerHeight;

    if (el.classList.contains("scroll-step")) {
      if (IS_MOBILE) {
        // whole step sits just below the pinned figure, inside the "being read" band
        return top - vh * 0.57;
      }
      const inner = el.querySelector("h3") || el;
      const ir = inner.getBoundingClientRect();
      return ir.top + window.scrollY - vh * 0.5 + 20;
    }

    if (el.classList.contains("panel")) return top;   // full-screen panels: align top

    return top + r.height / 2 - vh / 2;               // centre everything else
  }

  // the page uses CSS smooth scrolling; auto-play must move exactly, or phones drift
  function jump(y) {
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
  }

  // wait until the step is actually lit up; nudge the page if it isn't
  function whenActive(el, cb) {
    if (!el.classList.contains("scroll-step")) { cb(); return; }
    let tries = 0;
    (function check() {
      if (!playing) return;
      if (el.classList.contains("active")) { setTimeout(cb, 450); return; }  // let the fade-in finish
      tries += 1;
      if (tries > 12) { cb(); return; }
      if (tries % 3 === 0) jump(window.scrollY + window.innerHeight * 0.04);
      setTimeout(check, 120);
    })();
  }

  function scrollToY(y, done) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(max, y));

    if (reduce) { jump(y); done(); return; }

    const from = window.scrollY;
    const dist = y - from;
    const dur = Math.min(1800, 500 + Math.abs(dist) * 0.6);
    const t0 = performance.now();

    function frame(now) {
      if (!playing) return;
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      jump(from + dist * e);
      if (k < 1) anim = requestAnimationFrame(frame);
      else done();
    }
    anim = requestAnimationFrame(frame);
  }

  function next() {
    if (!playing) return;
    if (index >= stops.length) { stop(); return; }

    const el = stops[index];
    scrollToY(targetY(el), () => {
      whenActive(el, () => {
        timer = setTimeout(() => { index += 1; next(); }, readTime(el));
      });
    });
  }

  function setUI() {
    chip.setAttribute("aria-pressed", String(playing));
    chip.querySelector(".ap-icon").textContent = playing ? "❚❚" : "▶";
    chip.querySelector(".ap-label").textContent = playing ? "Pause" : "Auto-play";
  }

  function start(fromTop) {
    if (fromTop) {
      index = 0;
    } else {
      // pick up from wherever the reader is now
      const y = window.scrollY + window.innerHeight * 0.3;
      index = stops.findIndex((el) => el.getBoundingClientRect().top + window.scrollY >= y - 40);
      if (index < 0) index = 0;
    }
    playing = true;
    setUI();
    next();
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
    cancelAnimationFrame(anim);
    setUI();
  }

  if (chip) {
    chip.addEventListener("click", () => (playing ? stop() : start(false)));
  }

  if (startBtn) {
    startBtn.addEventListener("click", () => { index = 1; playing = true; setUI(); next(); });
  }

  // the reader takes over: pause
  ["wheel", "touchstart"].forEach((type) =>
    window.addEventListener(type, () => { if (playing) stop(); }, { passive: true })
  );

  window.addEventListener("keydown", (e) => {
    if (!playing) return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Escape"].includes(e.key)) stop();
  });

}
