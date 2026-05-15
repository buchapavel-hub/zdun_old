/* ============================================
   ZDUNSKIE RZEMIOSLO — interactive layer
   ============================================ */

// ⚠ POST submissions go here. Get this from your Google Apps Script deployment.
// Replace with: https://script.google.com/macros/s/AKfycb.../exec
const WEBHOOK_URL = "https://script.google.com/macros/s/[DEPLOYMENT_ID]/exec";

// Optional secondary endpoint (e.g., webhook to Zapier/Make/Bitrix24 etc). Leave empty to skip.
const WEBHOOK_URL_SECONDARY = "";

// ============================================
// dataLayer + GTM event helper
// ============================================
window.dataLayer = window.dataLayer || [];

function track(eventName, params = {}) {
  window.dataLayer.push({ event: eventName, ...params });
}

// ============================================
// Footer year
// ============================================
document.getElementById("footer-year").textContent = new Date().getFullYear();

// ============================================
// Smooth scroll for anchor links (header nav)
// (CSS handles it, but ensure header offset)
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", (e) => {
    const targetId = link.getAttribute("href");
    if (targetId === "#" || targetId.length < 2) return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const headerHeight = document.querySelector(".site-header").offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 8;
      window.scrollTo({ top, behavior: "smooth" });
    }
  });
});

// ============================================
// Phone click tracking
// ============================================
document.querySelectorAll('[data-track="phone_click"]').forEach(el => {
  el.addEventListener("click", () => {
    track("phone_click", {
      source: el.getAttribute("data-source") || "unknown"
    });
  });
});

// ============================================
// Email click tracking
// ============================================
document.querySelectorAll('[data-track="email_click"]').forEach(el => {
  el.addEventListener("click", () => track("email_click", {}));
});

// ============================================
// Modal open/close
// ============================================
function openModal(modalId, source = "") {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  // For quick form: set source on hidden field
  if (modalId === "modal-quick-form") {
    const sourceInput = document.getElementById("form-quick-source");
    if (sourceInput) sourceInput.value = source || "quick-modal";
  }

  // Use dialog API if supported
  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
    modal.style.display = "block";
  }
  document.body.style.overflow = "hidden";

  track("modal_open", { modal: modalId, source });
}

function closeModal(modal) {
  if (!modal) return;
  if (typeof modal.close === "function") {
    modal.close();
  } else {
    modal.removeAttribute("open");
    modal.style.display = "none";
  }
  document.body.style.overflow = "";
}

// Bind data-open triggers
document.querySelectorAll("[data-open]").forEach(btn => {
  btn.addEventListener("click", (e) => {
    const target = btn.getAttribute("data-open");
    const source = btn.getAttribute("data-source") || btn.getAttribute("data-segment") || "";

    if (target === "quick-form") {
      openModal("modal-quick-form", source);
    } else if (target === "multistep-form") {
      const segment = btn.getAttribute("data-segment") || "";
      const sourceInput = document.getElementById("form-modal-source");
      const segmentInput = document.getElementById("form-modal-segment");
      if (sourceInput) sourceInput.value = source;
      if (segmentInput) segmentInput.value = segment;

      // Pre-select segment radio in modal
      if (segment) {
        const radio = document.querySelector(`#modal-multistep input[name="segment_choice"][value="${segment}"]`);
        if (radio) radio.checked = true;
      }

      // Reset to step 1
      resetMultiStep("form-modal");
      openModal("modal-multistep", source);

      track("segment_click", { segment, source });
    }
  });
});

// Close buttons
document.querySelectorAll("[data-close-modal]").forEach(btn => {
  btn.addEventListener("click", () => {
    const modal = btn.closest("dialog");
    if (modal) closeModal(modal);
  });
});

// Close on backdrop click
document.querySelectorAll("dialog.modal").forEach(modal => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(modal);
  });
  // Native close event (e.g. Escape key) — restore body scroll
  modal.addEventListener("close", () => {
    document.body.style.overflow = "";
  });
});

// Escape key closes
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll("dialog.modal[open]").forEach(closeModal);
  }
});

// ============================================
// Multi-step form logic
// ============================================
function resetMultiStep(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.querySelectorAll(".form-step").forEach(step => step.classList.remove("is-active"));
  const firstStep = form.querySelector('.form-step[data-step="1"]');
  if (firstStep) firstStep.classList.add("is-active");

  form.querySelectorAll(".form-progress-dot").forEach((dot, idx) => {
    dot.classList.toggle("is-active", idx === 0);
    dot.classList.remove("is-done");
  });

  const errorBox = form.querySelector(".form-error");
  if (errorBox) errorBox.hidden = true;
}

function validateStep(form, stepNum) {
  const step = form.querySelector(`.form-step[data-step="${stepNum}"]`);
  if (!step) return false;

  if (stepNum == 1 || stepNum == 3) {
    // Radio group required
    const radios = step.querySelectorAll('input[type="radio"]');
    const checked = Array.from(radios).some(r => r.checked);
    if (!checked) {
      flashStepError(step, "Wybierz jedną z opcji.");
      return false;
    }
    return true;
  }

  // For steps with regular inputs
  const required = step.querySelectorAll("[required]");
  for (const field of required) {
    if (!field.checkValidity()) {
      field.reportValidity();
      return false;
    }
  }
  return true;
}

function flashStepError(stepEl, msg) {
  let err = stepEl.querySelector(".form-step-error");
  if (!err) {
    err = document.createElement("p");
    err.className = "form-error";
    err.style.cssText = "margin-top: 1rem; padding: 0.75rem; background: rgba(181, 71, 44, 0.08); border-radius: 6px; color: #8B3522; font-size: 0.9rem;";
    stepEl.appendChild(err);
  }
  err.textContent = msg;
  setTimeout(() => { if (err) err.remove(); }, 3000);
}

function goToStep(form, targetStep) {
  form.querySelectorAll(".form-step").forEach(step => step.classList.remove("is-active"));

  const target = form.querySelector(`.form-step[data-step="${targetStep}"]`);
  if (target) target.classList.add("is-active");

  form.querySelectorAll(".form-progress-dot").forEach((dot) => {
    const dotStep = parseInt(dot.getAttribute("data-step"), 10);
    dot.classList.toggle("is-active", dotStep === parseInt(targetStep, 10));
    dot.classList.toggle("is-done", dotStep < parseInt(targetStep, 10));
  });
}

// Bind next/prev buttons on all multi-step forms
document.querySelectorAll(".form-multi").forEach(form => {
  form.querySelectorAll(".form-next").forEach(btn => {
    btn.addEventListener("click", () => {
      const currentStep = parseInt(btn.getAttribute("data-step"), 10);
      if (!validateStep(form, currentStep)) return;

      track(`form_step_${currentStep}_complete`, {
        form_id: form.id,
        form_type: form.querySelector('input[name="form_type"]')?.value || ""
      });

      goToStep(form, currentStep + 1);
    });
  });

  form.querySelectorAll(".form-prev").forEach(btn => {
    btn.addEventListener("click", () => {
      const currentStep = parseInt(btn.getAttribute("data-step"), 10);
      goToStep(form, currentStep - 1);
    });
  });

  // Final submit
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateStep(form, 4)) return;
    await submitForm(form);
  });
});

// ============================================
// Single-step (quick) form handlers
// ============================================
document.querySelectorAll(".form-quick").forEach(form => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    await submitForm(form);
  });
});

// ============================================
// Form submission — POST to webhook(s)
// ============================================
async function submitForm(form) {
  const submitBtn = form.querySelector(".form-submit");
  const originalText = submitBtn ? submitBtn.textContent : "";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Wysyłam...";
  }

  const formData = new FormData(form);
  const payload = {};
  formData.forEach((value, key) => { payload[key] = value; });

  // Enrich with context
  payload.page_url = window.location.href;
  payload.referrer = document.referrer;
  payload.user_agent = navigator.userAgent;
  payload.timestamp = new Date().toISOString();
  // gclid + fbclid + utm capture
  const urlParams = new URLSearchParams(window.location.search);
  ["gclid", "fbclid", "wbraid", "gbraid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(p => {
    const v = urlParams.get(p) || sessionStorage.getItem(p) || "";
    if (v) payload[p] = v;
  });

  try {
    // Primary webhook (Google Apps Script)
    if (WEBHOOK_URL && !WEBHOOK_URL.includes("[DEPLOYMENT_ID]")) {
      await fetch(WEBHOOK_URL, {
        method: "POST",
        // Apps Script doesn't accept application/json from CORS without setup;
        // text/plain bypasses preflight and is parsed in Apps Script via e.postData.contents
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        mode: "no-cors"
      });
    }

    // Optional secondary webhook
    if (WEBHOOK_URL_SECONDARY) {
      fetch(WEBHOOK_URL_SECONDARY, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        mode: "no-cors"
      }).catch(() => {});
    }

    // GTM event (primary conversion)
    track("form_submit", {
      form_type: payload.form_type || "",
      source: payload.source || "",
      segment: payload.segment_choice || payload.segment || ""
    });

    // Show success state
    if (form.classList.contains("form-multi")) {
      goToStep(form, "success");
    } else {
      // single-step: show inline success
      const successMsg = form.querySelector(".form-success-msg");
      const errorMsg = form.querySelector(".form-error-msg");
      if (errorMsg) errorMsg.hidden = true;
      if (successMsg) successMsg.hidden = false;
      // Hide all fields
      form.querySelectorAll(".form-field, .form-checkbox, .form-submit").forEach(el => el.style.display = "none");
    }

  } catch (err) {
    console.error("Form submit error:", err);
    if (form.classList.contains("form-multi")) {
      const errBox = form.querySelector(".form-error");
      if (errBox) errBox.hidden = false;
    } else {
      const errMsg = form.querySelector(".form-error-msg");
      if (errMsg) errMsg.hidden = false;
    }
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  }
}

// ============================================
// Persist UTM/gclid params to sessionStorage
// (so they survive across SPA-like navigation if added later)
// ============================================
(function persistAttribution() {
  const urlParams = new URLSearchParams(window.location.search);
  ["gclid", "fbclid", "wbraid", "gbraid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(p => {
    const v = urlParams.get(p);
    if (v) sessionStorage.setItem(p, v);
  });
})();

// ============================================
// Sticky floating CTA — show after hero
// ============================================
const floatingCta = document.querySelector(".floating-cta");
const hero = document.getElementById("hero");
if (floatingCta && hero) {
  const ctaObserver = new IntersectionObserver(([entry]) => {
    floatingCta.classList.toggle("is-visible", !entry.isIntersecting);
  }, { threshold: 0.1 });
  ctaObserver.observe(hero);
}

// ============================================
// Scroll reveal
// ============================================
const revealEls = document.querySelectorAll(".section-head, .picker-tile, .segment-block, .usp-card, .process-step, .faq-item");
revealEls.forEach(el => el.classList.add("reveal"));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -60px 0px" });

revealEls.forEach(el => revealObserver.observe(el));

// ============================================
// Scroll depth tracking (25/50/75/90)
// ============================================
const scrollMarkers = { 25: false, 50: false, 75: false, 90: false };
window.addEventListener("scroll", () => {
  const scrollPct = (window.scrollY + window.innerHeight) / document.documentElement.scrollHeight * 100;
  Object.keys(scrollMarkers).forEach(marker => {
    if (!scrollMarkers[marker] && scrollPct >= parseInt(marker, 10)) {
      scrollMarkers[marker] = true;
      track(`scroll_${marker}`, { depth: parseInt(marker, 10) });
    }
  });
}, { passive: true });

// ============================================
// Time on page markers (30s / 60s / 120s)
// ============================================
[30, 60, 120].forEach(seconds => {
  setTimeout(() => {
    track(`time_${seconds}s`, { seconds });
  }, seconds * 1000);
});

// ============================================
// Exit intent (desktop only — no reliable mobile equivalent)
// Trigger: mouse leaves toward top of viewport, after 20s and scroll > 25%
// Shows once per session.
// ============================================
const isMobile = window.matchMedia("(max-width: 880px)").matches;
const SESSION_KEY = "exit_intent_shown";

if (!isMobile && !sessionStorage.getItem(SESSION_KEY)) {
  let canTrigger = false;
  let hasScrolled = false;

  // Arm after 20 seconds
  setTimeout(() => { canTrigger = true; }, 20000);

  window.addEventListener("scroll", () => {
    if (!hasScrolled) {
      const scrollPct = window.scrollY / document.documentElement.scrollHeight * 100;
      if (scrollPct > 25) hasScrolled = true;
    }
  }, { passive: true });

  document.addEventListener("mouseleave", (e) => {
    if (!canTrigger || !hasScrolled) return;
    if (e.clientY > 0) return; // only top exit

    sessionStorage.setItem(SESSION_KEY, "1");
    canTrigger = false;
    openModal("modal-exit");
    track("exit_intent_shown");
  });
}

// ============================================
// Inline form: sync segment from URL hash to inline form
// (so if someone scrolls directly to a segment, form pre-selects)
// ============================================
window.addEventListener("hashchange", syncInlineSegmentFromHash);
syncInlineSegmentFromHash();

function syncInlineSegmentFromHash() {
  const hash = window.location.hash.replace("#", "");
  const segmentMap = {
    "piec-kaflowy": "piec-kaflowy",
    "kominek": "kominek",
    "przemurowanie": "serwis",
    "kuchnia-ogrodowa": "kuchnia-ogrodowa",
    "piec-chlebowy": "piec-chlebowy",
    "wedzarnia": "wedzarnia"
  };
  if (segmentMap[hash]) {
    const inlineSegmentInput = document.getElementById("form-inline-segment");
    if (inlineSegmentInput) inlineSegmentInput.value = segmentMap[hash];

    const radio = document.querySelector(`#form-inline input[name="segment_choice"][value="${segmentMap[hash]}"]`);
    if (radio) radio.checked = true;
  }
}
