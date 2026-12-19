/**
 * Tungas Constructions - Site script
 * -----------------------------------
 * 1) GOOGLE PROFILE: set your real Google Business Profile URL below.
 * 2) N8N WEBHOOK: paste your n8n webhook URL below when ready.
 */
const CONFIG = {
  // Example: "https://www.google.com/maps/place/Tungas+Constructions/..."
  // or your Google Business Profile share link.
  GOOGLE_PROFILE_URL: "https://www.google.com/maps/search/?api=1&query=Tungas+Constructions+Darwin+NT",

  // Optional: a direct Google "Write a review" link (if you have it).
  // If left blank, the Google profile URL will be used.
  GOOGLE_REVIEW_URL: "",

  // Paste your n8n production webhook URL here (e.g. "https://your-n8n.app/webhook/xxxx")
  N8N_WEBHOOK_URL: "",

  // Where enquiries should be sent as a fallback email (shown in payload / useful for reference)
  BUSINESS_EMAIL: "hello@tungasconstructions.com.au",
  BUSINESS_NAME: "Tungas Constructions"
};

(() => {
  "use strict";

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // ---------- Google profile links ----------
  const googleUrl = CONFIG.GOOGLE_PROFILE_URL || "https://www.google.com/maps/search/?api=1&query=Tungas+Constructions+Darwin+NT";
  const reviewUrl = CONFIG.GOOGLE_REVIEW_URL || googleUrl;
  ["#topbarGoogleLink", "#googleReviewsLink", "#contactGoogleLink", "#footerGoogleLink", "#footerGoogleTextLink"].forEach(id => {
    const el = $(id);
    if (el) el.href = id === "#googleReviewsLink" ? reviewUrl : googleUrl;
  });

  // ---------- Header / mobile nav ----------
  const header = $("#siteHeader");
  const toggle = $("#menuToggle");
  const nav = $("#navLinks");

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.classList.toggle("active", open);
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

    // Close on nav link click
    $$(".nav-link, .nav-cta", nav).forEach(link => {
      link.addEventListener("click", () => setMenu(false));
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setMenu(false);
    });

    // Reset on desktop resize (matches the CSS mobile-nav breakpoint at 980px)
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth > 980) setMenu(false);
      }, 100);
    });
  }

  // Header scroll state
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 20);

    const backToTop = $("#backToTop");
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Back to top ----------
  const backToTop = $("#backToTop");
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  // ---------- Smooth anchor offset for fixed header ----------
  // Native scroll-behavior handles most cases; this corrects fixed-header offset for JS-triggered focus.
  // Supports cross-page hashes (e.g., contact.html#quoteForm)
  function getHeaderOffset() {
    const topbarH = 44;
    const headerH = header ? header.offsetHeight : 84;
    const scrolled = window.scrollY > 20;
    return headerH + (scrolled ? 10 : topbarH + 10);
  }

  function scrollToHash(hash) {
    const target = $(hash);
    if (!target) return false;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
    window.scrollTo({ top: Math.max(top, 0), behavior: prefersReduced ? "auto" : "smooth" });
    history.pushState(null, "", hash);
    return true;
  }

  // Handle same-page anchor links
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      // Only handle same-page links here; cross-page handled by hash on load
      if (id.startsWith("#") && scrollToHash(id)) {
        e.preventDefault();
      }
    });
  });

  // Handle hash on page load (for cross-page links like contact.html#quoteForm)
  if (location.hash) {
    // Small delay to ensure layout is settled
    setTimeout(() => scrollToHash(location.hash), 0);
  }

  // ---------- Active nav link on scroll ----------
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link[href^='#']");
  function setActiveLink() {
    let current = "";
    const offset = getHeaderOffset() + 120;
    sections.forEach(section => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) current = section.id;
    });
    navLinks.forEach(link => {
      const isActive = link.getAttribute("href") === `#${current}`;
      link.classList.toggle("active", isActive);
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  // ---------- Reveal on scroll ----------
  const revealEls = $$(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => io.observe(el));
  } else {
    // No IntersectionObserver or reduced motion: show all immediately
    revealEls.forEach(el => el.classList.add("visible"));
  }

  // ---------- Service preselect (from service cards/footer links) ----------
  function preselectService(serviceName) {
    const select = $("#projectType");
    if (!select || !serviceName) return;
    const options = Array.from(select.options);
    const match = options.find(o => o.value.toLowerCase() === serviceName.toLowerCase());
    if (match) {
      select.value = match.value;
      // subtle highlight
      select.style.borderColor = "#c9895e";
      setTimeout(() => { select.style.borderColor = ""; }, 1200);
    }
  }

  $$("[data-service]").forEach(el => {
    el.addEventListener("click", () => {
      const service = el.getAttribute("data-service");
      if (service) preselectService(service);
    });
  });

  // ---------- FAQ accordion ----------
  $$(".faq-item").forEach(item => {
    const btn = $(".faq-question", item);
    const answer = $(".faq-answer", item);
    if (!btn || !answer) return;

    // Ensure answer has a wrapper div for grid animation
    if (!answer.querySelector(":scope > div")) {
      const wrapper = document.createElement("div");
      while (answer.firstChild) wrapper.appendChild(answer.firstChild);
      answer.appendChild(wrapper);
    }

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      // close others
      $$(".faq-item").forEach(other => {
        if (other === item) return;
        other.classList.remove("open");
        const b = $(".faq-question", other);
        if (b) b.setAttribute("aria-expanded", "false");
      });

      item.classList.toggle("open", !isOpen);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });

    // Initial state: collapsed (answers remain in the DOM and CSS animates them)
    btn.setAttribute("aria-expanded", "false");
  });

  // ---------- Footer year ----------
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Quote form (n8n webhook integration) ----------
  const form = $("#quoteForm");
  const submitBtn = $("#submitBtn");
  const formError = $("#formError");
  const formSuccess = $("#formSuccess");
  const sendAnother = $("#sendAnother");

  function showError(msg) {
    if (!formError) return;
    formError.textContent = msg;
    formError.classList.toggle("show", !!msg);
  }

  function clearErrors() {
    showError("");
    $$(".field.has-error", form).forEach(f => f.classList.remove("has-error"));
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    submitBtn.classList.toggle("loading", loading);
  }

  function getFormData() {
    const fd = new FormData(form);
    return {
      name: String(fd.get("name") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      location: String(fd.get("location") || "").trim(),
      projectType: String(fd.get("projectType") || "").trim(),
      message: String(fd.get("message") || "").trim(),
      preferredContact: String(fd.get("preferredContact") || "").trim(),
      company_website: String(fd.get("company_website") || "").trim() // honeypot
    };
  }

  function validate(data) {
    const errors = [];
    const setErr = (id) => {
      const el = $("#" + id);
      const field = el ? el.closest(".field") : null;
      if (field) field.classList.add("has-error");
    };

    if (!data.name) { errors.push("Please enter your name."); setErr("name"); }
    if (!data.phone) { errors.push("Please enter a phone number."); setErr("phone"); }
    if (!data.email) { errors.push("Please enter your email address."); setErr("email"); }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { errors.push("Please enter a valid email address."); setErr("email"); }
    if (!data.projectType) { errors.push("Please select a project type."); setErr("projectType"); }
    if (!data.message) { errors.push("Please tell us a bit about your project."); setErr("message"); }

    return errors;
  }

  function buildPayload(data) {
    return {
      source: "website",
      form: "quote_request",
      submittedAt: new Date().toISOString(),
      business: CONFIG.BUSINESS_NAME,
      page: window.location.href,
      name: data.name,
      phone: data.phone,
      email: data.email,
      location: data.location,
      projectType: data.projectType,
      message: data.message,
      preferredContact: data.preferredContact,
      // handy flat fields for n8n/CRM mappings
      subject: `New website enquiry - ${data.projectType || "General"}`,
      // UTM / referrer capture (useful for ads)
      referrer: document.referrer || "",
      utm_source: new URLSearchParams(window.location.search).get("utm_source") || "",
      utm_medium: new URLSearchParams(window.location.search).get("utm_medium") || "",
      utm_campaign: new URLSearchParams(window.location.search).get("utm_campaign") || ""
    };
  }

  async function submitToWebhook(payload) {
    const url = (CONFIG.N8N_WEBHOOK_URL || "").trim();
    if (!url) {
      // Integration-ready but not configured yet.
      throw new Error("NO_WEBHOOK");
    }

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Webhook error (${res.status}) ${text}`.trim());
    }
    return true;
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErrors();

      const data = getFormData();

      // Honeypot: silently "succeed"
      if (data.company_website) {
        form.reset();
        if (formSuccess) formSuccess.classList.add("show");
        return;
      }

      const errors = validate(data);
      if (errors.length) {
        showError(errors[0]);
        return;
      }

      const payload = buildPayload(data);
      setLoading(true);

      try {
        await submitToWebhook(payload);
        form.reset();
        if (formSuccess) formSuccess.classList.add("show");
      } catch (err) {
        if (err && err.message === "NO_WEBHOOK") {
          showError("This form is ready to go — just add your n8n webhook URL in script.js (CONFIG.N8N_WEBHOOK_URL) to start receiving enquiries. For now, please call or email us directly.");
        } else {
          console.error("Form submission error:", err);
          showError("Something went wrong sending your enquiry. Please try again, or call/email us directly.");
        }
      } finally {
        setLoading(false);
      }
    });
  }

  if (sendAnother) {
    sendAnother.addEventListener("click", () => {
      if (formSuccess) formSuccess.classList.remove("show");
      clearErrors();
      const name = $("#name");
      if (name) name.focus();
    });
  }
})();