/*
  script.js — AgroLens Frontend JavaScript
  ==========================================
  Handles WhatsApp integration + UI interactions + language switching
*/

// ============================================================
// CONFIGURATION
// ============================================================

// Twilio WhatsApp number (sandbox or real)
const WHATSAPP_NUMBER = "14155238886";

// Make this LET (IMPORTANT so language can change it)
let WHATSAPP_MESSAGE = "Hello AgroLens! 🌿 I want to diagnose my crop disease. I will send a photo now.";

let selectedLanguage = "en";


// ============================================================
// OPEN WHATSAPP FUNCTION
// ============================================================

function openWhatsApp() {

  const encodedMessage = encodeURIComponent(WHATSAPP_MESSAGE);

  const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

  console.log("Opening WhatsApp:", whatsappURL);

  window.open(whatsappURL, "_blank");

  showButtonFeedback();
}


// ============================================================
// BUTTON FEEDBACK
// ============================================================

function showButtonFeedback() {

  const btn = document.getElementById("startBtn");
  if (!btn) return;

  const originalHTML = btn.innerHTML;

  btn.innerHTML = `<span class="btn-icon">✅</span> Opening WhatsApp... <span class="btn-arrow">→</span>`;
  btn.disabled = true;
  btn.style.opacity = "0.8";

  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.disabled = false;
    btn.style.opacity = "1";
  }, 3000);
}


// ============================================================
// 🌍 LANGUAGE SWITCHER
// ============================================================

function changeLanguage(){

  const lang = document.getElementById("languageSelect").value;
  selectedLanguage = lang;

  console.log("Selected language:", lang);

  // Change WhatsApp message based on language
  if(lang === "en"){
    WHATSAPP_MESSAGE = "Hello AgroLens! 🌿 I want to diagnose my crop disease. I will send a photo now.";
  }

  else if(lang === "kn"){
    WHATSAPP_MESSAGE = "ನಮಸ್ಕಾರ AgroLens 🌿 ನನ್ನ ಬೆಳೆ ರೋಗವನ್ನು ಪರೀಕ್ಷಿಸಲು ಬಯಸುತ್ತೇನೆ. ನಾನು ಫೋಟೋ ಕಳುಹಿಸುತ್ತೇನೆ.";
  }

  else if(lang === "hi"){
    WHATSAPP_MESSAGE = "नमस्ते AgroLens 🌿 मैं अपनी फसल की बीमारी जांचना चाहता हूँ। मैं फोटो भेजूंगा।";
  }
}


// ============================================================
// SCROLL ANIMATIONS (STEP CARDS)
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  const stepCards = document.querySelectorAll(".step-card");

  stepCards.forEach(function (card, index) {

    card.style.transitionDelay = `${index * 0.1}s`;

    card.style.opacity = "0";
    card.style.transform = "translateY(20px)";
    card.style.transition = "opacity 0.5s ease, transform 0.5s ease";

    observer.observe(card);
  });

  const styleTag = document.createElement("style");
  styleTag.textContent = `
    .step-card.visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(styleTag);
});


// ============================================================
// SMOOTH SCROLL FOR NAV LINKS
// ============================================================

document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener("click", function (event) {

    event.preventDefault();

    const targetId = this.getAttribute("href").slice(1);
    const targetEl = document.getElementById(targetId);

    if (targetEl) {
      const offsetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: offsetTop, behavior: "smooth" });
    }
  });
});