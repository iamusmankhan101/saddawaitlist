/* ─── app.js ─── */

/* ══════════════════════════════════════
   RADIO SELECTION LOGIC
══════════════════════════════════════ */
function initRadioGroups() {
  const radioOptions = document.querySelectorAll('.radio-option');

  radioOptions.forEach(option => {
    option.addEventListener('click', () => {
      const input = option.querySelector('input[type="checkbox"]');
      if (!input) return;

      // Toggle this option
      input.checked = !input.checked;
      option.classList.toggle('selected', input.checked);

      // Clear error if at least one is selected in this group
      const fieldGroup = option.closest('.field-group');
      if (fieldGroup) {
        const groupName = input.name;
        const anyChecked = fieldGroup.querySelectorAll(`input[name="${groupName}"]:checked`).length > 0;
        const err = fieldGroup.querySelector('.field-error');
        if (anyChecked && err) err.classList.remove('visible');
      }
    });
  });
}

/* ══════════════════════════════════════
   FORM VALIDATION & SUBMIT
══════════════════════════════════════ */
function initForm() {
  const form    = document.getElementById('waitlist-form');
  const ctaBtn  = document.getElementById('cta-btn');
  const ctaText = ctaBtn?.querySelector('.cta-text');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;

    // Validate notification time (at least one checked)
    const timesSelected = form.querySelectorAll('input[name="notify_time"]:checked');
    const errTime = document.getElementById('err-time');
    if (timesSelected.length === 0) {
      errTime?.classList.add('visible');
      valid = false;
    } else {
      errTime?.classList.remove('visible');
    }

    // Validate story type (at least one checked)
    const storiesSelected = form.querySelectorAll('input[name="story_type"]:checked');
    const errStory = document.getElementById('err-story');
    if (storiesSelected.length === 0) {
      errStory?.classList.add('visible');
      valid = false;
    } else {
      errStory?.classList.remove('visible');
    }

    // Validate name
    const nameInput = document.getElementById('name-input');
    const errName   = document.getElementById('err-name');
    const nameVal   = nameInput?.value.trim();

    if (!nameVal) {
      errName?.classList.add('visible');
      if (valid) nameInput?.focus();
      valid = false;
    } else {
      errName?.classList.remove('visible');
    }

    // Validate email
    const emailInput = document.getElementById('email-input');
    const errEmail   = document.getElementById('err-email');
    const emailVal   = emailInput?.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailVal || !emailRegex.test(emailVal)) {
      errEmail?.classList.add('visible');
      if (valid) emailInput?.focus();
      valid = false;
    } else {
      errEmail?.classList.remove('visible');
    }

    if (!valid) return;

    // ─── Loading State ───
    ctaBtn?.classList.add('loading');
    if (ctaText) ctaText.textContent = 'Joining…';

    // ─── Submit to Google Sheets ───
    // IMPORTANT: Replace the URL below with your deployed Google Apps Script Web App URL!
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzD4mpi4rybGY4srsGsK89gp7ToMyKswfupnovbwIZKUQnIpufBq13gqXrKMP1EpzDCAQ/exec";

    if (GOOGLE_SCRIPT_URL !== "YOUR_GOOGLE_SCRIPT_WEB_APP_URL_HERE") {
      try {
        const urlParams = new URLSearchParams();
        urlParams.append('name', nameVal);
        urlParams.append('email', emailVal);
        urlParams.append('notify_time', Array.from(timesSelected).map(i => i.value).join(', '));
        urlParams.append('story_type', Array.from(storiesSelected).map(i => i.value).join(', '));
        urlParams.append('timestamp', new Date().toLocaleString());

        // We use mode: 'no-cors' to avoid cross-origin issues with Google Scripts
        await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: urlParams.toString()
        });
      } catch (error) {
        console.error('Form submission failed:', error);
      }
    } else {
      // If URL isn't set, fallback to a simulation for testing
      console.warn("Google Script URL not set. Simulating submission...");
      await new Promise(resolve => setTimeout(resolve, 1400));
    }

    // ─── Show Thank You ───
    showThankYou();
  });
}

/* ══════════════════════════════════════
   SHOW THANK YOU PAGE
══════════════════════════════════════ */
function showThankYou() {
  const mainPage = document.getElementById('main-page');
  const tyPage   = document.getElementById('thank-you-page');

  if (mainPage) mainPage.classList.add('hidden');
  if (tyPage)   tyPage.classList.remove('hidden');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Confetti burst
  spawnStars();
}

/* ══════════════════════════════════════
   STAR / CONFETTI BURST (lightweight)
══════════════════════════════════════ */
function spawnStars() {
  const emojis = ['✨', '🌙', '⭐', '🌟', '☽'];
  const count  = 28;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position: fixed;
        top: ${Math.random() * 30 + 10}%;
        left: ${Math.random() * 100}%;
        font-size: ${Math.random() * 14 + 12}px;
        pointer-events: none;
        z-index: 9999;
        opacity: 1;
        transition: transform ${1.2 + Math.random()}s ease-out, opacity ${1.5 + Math.random()}s ease-out;
        will-change: transform, opacity;
      `;
      document.body.appendChild(el);

      // Trigger animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.transform = `translate(${(Math.random() - 0.5) * 200}px, ${-(80 + Math.random() * 120)}px) rotate(${Math.random() * 360}deg)`;
          el.style.opacity   = '0';
        });
      });

      setTimeout(() => el.remove(), 3000);
    }, i * 55);
  }
}

/* ══════════════════════════════════════
   SCROLL-IN ANIMATIONS (Intersection Observer)
══════════════════════════════════════ */
function initScrollAnimations() {
  const cards = document.querySelectorAll('.value-card');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 120);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  cards.forEach(card => observer.observe(card));
}

/* ══════════════════════════════════════
   SHARE FUNCTIONS
══════════════════════════════════════ */
function shareTwitter() {
  const text  = encodeURIComponent('Replace your morning doomscroll with 5 minutes of peace. 🌙 Check out Sadda — daily Islamic audio stories coming to iOS & Android!');
  const url   = encodeURIComponent(window.location.href);
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'noopener');
}

function shareWhatsApp() {
  const text = encodeURIComponent('Replace your morning doomscroll with 5 minutes of peace. 🌙 Join the Sadda private beta — daily Islamic audio stories coming to iOS & Android: ' + window.location.href);
  window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
}

function copyLink() {
  const copyBtn  = document.getElementById('share-copy');
  navigator.clipboard.writeText(window.location.href).then(() => {
    if (copyBtn) {
      copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
      copyBtn.style.color        = '#d4af37';
      copyBtn.style.borderColor  = 'rgba(212,175,55,0.4)';
      copyBtn.style.background   = 'rgba(212,175,55,0.08)';

      setTimeout(() => {
        copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy Link`;
        copyBtn.style.color        = '';
        copyBtn.style.borderColor  = '';
        copyBtn.style.background   = '';
      }, 2500);
    }
  }).catch(() => {
    alert('Could not copy link. Please copy it manually.');
  });
}

/* ══════════════════════════════════════
   INIT
══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initRadioGroups();
  initForm();
  initScrollAnimations();
});
