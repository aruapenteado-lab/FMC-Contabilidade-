(function () {
  "use strict";

  /* ===== CONFIGURAÇÃO ===== */
  var WHATSAPP_NUMBER = "5517991891414";
  var DEFAULT_MESSAGE = "Olá! Encontrei a FCM Contabilidade pelo site e gostaria de saber mais sobre os serviços.";
  var GA_ID = "G-XXXXXXXXXX"; // trocar pelo ID de medição do Google Analytics 4 da FCM
  // Recebimento do formulário: o primeiro envio gera um e-mail de ativação para a FCM confirmar.
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/fcmcontabilidade@gmail.com";

  /* ===== COOKIES E MEDIÇÃO (GA4 só carrega com consentimento) ===== */
  var KEY = "fcm_cookies";
  function getConsent() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setConsent(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (!GA_ID || GA_ID === "G-XXXXXXXXXX" || window.__gaLoaded) return;
    window.__gaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }
  function track(name, params) {
    if (getConsent() === "granted" && window.gtag) {
      params = params || {};
      params.page_path = location.pathname;
      window.gtag("event", name, params);
    }
  }

  var banner = document.getElementById("cookieBanner");
  function showBanner() { if (banner) banner.classList.add("is-visible"); }
  function hideBanner() { if (banner) banner.classList.remove("is-visible"); }
  if (getConsent() === "granted") { loadGA(); }
  else if (getConsent() === null) { showBanner(); }
  if (banner) {
    banner.querySelectorAll("[data-consent]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-consent");
        setConsent(v); hideBanner();
        if (v === "granted") loadGA();
      });
    });
  }
  document.querySelectorAll(".js-cookie-settings").forEach(function (b) { b.addEventListener("click", showBanner); });

  /* ===== WHATSAPP: mensagem pré-preenchida por serviço + evento ===== */
  document.querySelectorAll(".js-whatsapp").forEach(function (el) {
    var topic = el.getAttribute("data-wa");
    var msg = topic ? "Olá, conheci a FCM pelo site e gostaria de informações sobre " + topic + "." : DEFAULT_MESSAGE;
    el.setAttribute("href", "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg));
    el.addEventListener("click", function () { track("whatsapp_click", { service: topic || "geral" }); });
  });

  /* ===== CABEÇALHO ===== */
  var header = document.querySelector(".site-header");
  var lastState = false;
  function updateHeader() {
    var s = window.scrollY > 12;
    if (s !== lastState) { header.classList.toggle("is-scrolled", s); lastState = s; }
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ===== MENU MÓVEL ===== */
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("mainNav");
  var overlay = document.getElementById("navOverlay");
  function openMenu() { nav.classList.add("is-open"); overlay.classList.add("is-visible"); toggle.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; }
  function closeMenu() { nav.classList.remove("is-open"); overlay.classList.remove("is-visible"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
  toggle.addEventListener("click", function () { nav.classList.contains("is-open") ? closeMenu() : openMenu(); });
  overlay.addEventListener("click", closeMenu);
  nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ===== ROLAGEM SUAVE (âncoras da mesma página) ===== */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id.length > 1) {
        var t = document.querySelector(id);
        if (t) {
          e.preventDefault();
          window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - header.offsetHeight + 1, behavior: "smooth" });
        }
      }
    });
  });

  /* ===== ACORDEÃO ===== */
  document.querySelectorAll(".accordion-item").forEach(function (item) {
    var trigger = item.querySelector(".accordion-trigger");
    trigger.addEventListener("click", function () {
      var open = item.classList.contains("is-open");
      item.parentElement.querySelectorAll(".accordion-item").forEach(function (o) {
        o.classList.remove("is-open");
        o.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
      });
      if (!open) { item.classList.add("is-open"); trigger.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ===== REVELAÇÃO AO ROLAR ===== */
  var targets = document.querySelectorAll(".trust-strip, .section-head, .link-cards, .content-blocks, .specialization-grid, .about-grid, .steps, .accordion, .final-inner, .contact-grid, .legal");
  targets.forEach(function (el) { el.classList.add("reveal-on-scroll"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    targets.forEach(function (el) { io.observe(el); });
  } else { targets.forEach(function (el) { el.classList.add("is-visible"); }); }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ===== FORMULÁRIO DE ORÇAMENTO ===== */
  var form = document.getElementById("quoteForm");
  if (form) {
    var loadedAt = Date.now();
    var status = form.querySelector(".form-status");
    var params = new URLSearchParams(location.search);
    if (params.get("servico")) form.elements.servico.value = params.get("servico");

    function setErr(input, msg) {
      var f = input.closest(".field");
      if (!f) return;
      f.classList.toggle("invalid", !!msg);
      var e = f.querySelector(".err"); if (e) e.textContent = msg || "";
      input.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    function validate() {
      var ok = true, first = null;
      ["nome", "telefone", "email", "cidade_uf", "servico", "possui_cnpj"].forEach(function (n) {
        var el = form.elements[n], v = el.value.trim(), m = "";
        if (!v) m = "Preencha este campo.";
        else if (n === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) m = "Informe um e-mail válido.";
        else if (n === "telefone" && v.replace(/\D/g, "").length < 10) m = "Informe o telefone com DDD.";
        setErr(el, m);
        if (m) { ok = false; first = first || el; }
      });
      if (!form.elements.consent.checked) { ok = false; first = first || form.elements.consent; status.textContent = "Marque a concordância com a Política de Privacidade para enviar."; status.className = "form-status fail"; }
      if (first) first.focus();
      return ok;
    }
    function waLink() { return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(DEFAULT_MESSAGE); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.textContent = ""; status.className = "form-status";
      if (!validate()) return;
      var btn = form.querySelector('button[type="submit"]');
      var spam = form.elements._honey.value !== "" || Date.now() - loadedAt < 3000;
      var servicoTxt = form.elements.servico.options[form.elements.servico.selectedIndex].text;
      if (spam) { status.textContent = "Recebemos sua solicitação! Em breve a equipe da FCM entrará em contato."; status.className = "form-status ok"; return; }
      var data = {
        nome: form.elements.nome.value.trim(), telefone: form.elements.telefone.value.trim(), email: form.elements.email.value.trim(),
        cidade_uf: form.elements.cidade_uf.value.trim(), servico: servicoTxt, possui_cnpj: form.elements.possui_cnpj.value,
        mensagem: form.elements.mensagem.value.trim(), pagina_de_origem: location.href,
        _subject: "Novo pedido de orçamento pelo site — " + servicoTxt, _template: "table", _captcha: "false"
      };
      btn.disabled = true; btn.textContent = "Enviando...";
      fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || String(j.success) === "false") throw new Error("falha"); }); })
        .then(function () {
          form.reset();
          status.textContent = "Recebemos sua solicitação! Em breve a equipe da FCM entrará em contato.";
          status.className = "form-status ok";
          track("form_submit", { service: servicoTxt });
        })
        .catch(function () {
          status.innerHTML = 'Não foi possível enviar agora. Tente novamente ou <a href="' + waLink() + '" target="_blank" rel="noopener">fale conosco pelo WhatsApp</a>.';
          status.className = "form-status fail";
        })
        .then(function () { btn.disabled = false; btn.textContent = "Enviar solicitação"; });
    });
  }
})();
