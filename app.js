(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Theme
  const themeToggle = $("#themeToggle");
  const savedTheme = localStorage.getItem("rb_theme");
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

  function syncThemeIcon() {
    if (!themeToggle) return;
    const iconSpan = $(".icon", themeToggle);
    const theme = document.documentElement.getAttribute("data-theme");
    if (iconSpan) iconSpan.textContent = theme === "light" ? "🌙" : "☀";
  }
  syncThemeIcon();

  themeToggle?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "" : "light";
    if (next) document.documentElement.setAttribute("data-theme", next);
    else document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("rb_theme", next || "");
    syncThemeIcon();
  });

  // Mobile menu
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  burger?.addEventListener("click", () => {
    const expanded = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", String(!expanded));
    if (!mobileMenu) return;
    mobileMenu.hidden = expanded;
  });

  // Modal helpers
  const modal = $("#modal");
  const modalTitle = $("#modalTitle");
  const modalBody = $("#modalBody");

  function openModal(title, html) {
    if (!modal || !modalTitle || !modalBody) return;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  modal?.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;
    if (t.getAttribute("data-close") === "true") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Password toggle (home)
  const pwToggle = $("#pwToggle");
  const password = $("#password");
  pwToggle?.addEventListener("click", () => {
    if (!password) return;
    const isPw = password.type === "password";
    password.type = isPw ? "text" : "password";
    pwToggle.textContent = isPw ? "Hide" : "Show";
  });

  // Sign-in demo
  const signinForm = $("#signinForm");
  const userId = $("#userId");
  const remember = $("#remember");

  // Pre-fill saved user
  const savedUser = localStorage.getItem("rb_user");
  if (savedUser && userId) userId.value = savedUser;

  signinForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = (userId?.value || "").trim();
    const p = (password?.value || "").trim();

    if (!u || !p) {
      openModal("Sign in", `<p>Please enter a <strong>User ID</strong> and <strong>Password</strong> (demo).</p>`);
      return;
    }
    if (remember?.checked) localStorage.setItem("rb_user", u);
    else localStorage.removeItem("rb_user");

    openModal(
      "Signed in (demo)",
      `<p>Welcome, <strong>${escapeHtml(u)}</strong>!</p>
       <p>This is a front-end demo. Next step: connect a real auth system (Node/Express + sessions/JWT) and secure APIs.</p>`
    );
    signinForm.reset();
  });

  $("#enrollBtn")?.addEventListener("click", () => {
    openModal("Enroll (demo)", `<p>Enrollment flow would collect identity + set up credentials. This demo does not store personal data.</p>`);
  });

  // Accounts “apply” buttons
  $$("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-open");
      openModal(
        "Application (demo)",
        `<p><strong>${key}</strong></p>
         <p>This would open a multi-step application: personal info → verification → funding → review.</p>`
      );
    });
  });

  // Cards data + filter
  const cardsGrid = $("#cardsGrid");
  const CARDS = [
    { id: "rb-cash", name: "River Cash Back", type: "cashback", perk: "2% on everyday spend", apr: "18.99–27.99% (demo)" },
    { id: "rb-travel", name: "River Travel", type: "travel", perk: "Points + travel perks", apr: "19.99–28.99% (demo)" },
    { id: "rb-balance", name: "River Balance", type: "balance", perk: "0% intro (demo)", apr: "17.99–26.99% (demo)" },
    { id: "rb-student", name: "River Student", type: "cashback", perk: "Build credit responsibly", apr: "19.99–29.99% (demo)" },
    { id: "rb-premium", name: "River Premium", type: "travel", perk: "Premium rewards (demo)", apr: "20.99–29.99% (demo)" },
    { id: "rb-flex", name: "River Flex", type: "balance", perk: "Flexible payments (demo)", apr: "18.49–27.49% (demo)" }
  ];

  function cardHTML(c) {
    const tag =
      c.type === "cashback" ? "tag tag-blue" :
      c.type === "travel" ? "tag tag-purple" :
      "tag tag-gold";

    const label =
      c.type === "cashback" ? "Cash back" :
      c.type === "travel" ? "Travel" :
      "Balance transfer";

    return `
      <article class="product card">
        <div class="product-top">
          <span class="${tag}">${label}</span>
          <span class="tiny muted">${c.apr}</span>
        </div>
        <h3>${c.name}</h3>
        <p>${c.perk}</p>
        <button class="btn btn-primary btn-block" data-card="${c.id}">View details</button>
      </article>
    `;
  }

  function renderCards(filter) {
    if (!cardsGrid) return;
    const list = filter === "all" ? CARDS : CARDS.filter(x => x.type === filter);
    cardsGrid.innerHTML = list.map(cardHTML).join("");
    $$("[data-card]", cardsGrid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-card");
        const c = CARDS.find(x => x.id === id);
        if (!c) return;
        openModal(
          "Card details",
          `<p><strong>${c.name}</strong></p>
           <p>${c.perk}</p>
           <p class="tiny muted">${c.apr}</p>
           <hr class="divider" />
           <p>Demo only. A real application would include disclosures, eligibility, and secure submission.</p>`
        );
      });
    });
  }

  if (cardsGrid) renderCards("all");

  $$("input[name='cardFilter']").forEach((r) => {
    r.addEventListener("change", () => renderCards(r.value));
  });

  // Loan calculator
  const loanCalc = $("#loanCalc");
  loanCalc?.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number($("#amount")?.value || 0);
    const apr = Number($("#apr")?.value || 0);
    const years = Number($("#years")?.value || 0);
    const type = $("#type")?.value || "home";
    const out = $("#loanResult");

    if (!amount || !apr || !years || !out) {
      openModal("Estimator", `<p>Please enter amount, APR, and term.</p>`);
      return;
    }

    // monthly payment formula
    const r = (apr / 100) / 12;
    const n = years * 12;
    const payment = (amount * r) / (1 - Math.pow(1 + r, -n));
    const total = payment * n;
    const interest = total - amount;

    const label = type === "home" ? "Home loan" : type === "auto" ? "Auto loan" : "Personal loan";

    out.innerHTML = `
      <div><strong>${label} estimate</strong></div>
      <div>Monthly: <strong>$${payment.toFixed(2)}</strong></div>
      <div>Total paid: <strong>$${total.toFixed(2)}</strong></div>
      <div>Interest: <strong>$${interest.toFixed(2)}</strong></div>
    `;
  });

  // Zip search demo
  const zipSearch = $("#zipSearch");
  zipSearch?.addEventListener("submit", (e) => {
    e.preventDefault();
    const zip = ($("#zip")?.value || "").trim();
    const out = $("#zipResult");
    if (!out) return;

    if (zip.length < 5) {
      out.innerHTML = `<p>Please enter a valid ZIP code.</p>`;
      return;
    }

    out.innerHTML = `
      <div><strong>Results near ${escapeHtml(zip)}</strong></div>
      <ul class="bullets">
        <li>RiverBank Downtown ATM — 0.8 mi</li>
        <li>RiverBank Financial Center — 1.6 mi</li>
        <li>RiverBank Drive-Thru ATM — 2.4 mi</li>
      </ul>
      <p class="tiny muted">Demo list only.</p>
    `;
  });

  // Contact form demo
  $("#contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const hint = $("#contactHint");
    if (hint) hint.textContent = "Sent (demo). Connect this to EmailJS or a Node API later.";
    e.target.reset();
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[c]));
  }
})();
