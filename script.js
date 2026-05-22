/* ══════════════════════════════════════════════
   PRAYAS Prize Selection — script.js
   IIT Kanpur · Prabandhan · DIR/IITK/2026
   ══════════════════════════════════════════════ */

'use strict';

// ── State ──────────────────────────────────────
let pendingChoice = null;   // 'laptop' | 'tablet'
let finalChoice   = null;   // locked in after confirmation

// ── Element refs ──────────────────────────────
const confirmModal     = document.getElementById('confirmModal');
const successModal     = document.getElementById('successModal');
const chosenPrizeLabel = document.getElementById('chosenPrizeLabel');
const modalIcon        = document.getElementById('modalIcon');
const successPrizeName = document.getElementById('successPrizeName');
const notesField       = document.getElementById('notesField');
const charCount        = document.getElementById('charCount');

// ── Prize metadata ────────────────────────────
const PRIZES = {
  laptop: {
    label:     'Windows Laptop',
    icon:      '💻',
    displayName: 'Windows Laptop',
  },
  tablet: {
    label:     'Digital Tablet',
    icon:      '📱',
    displayName: 'Digital Tablet',
  },
};

// ── Open Confirmation Modal ───────────────────
function openConfirmModal(choice) {
  // If already finalised, don't re-open
  if (finalChoice) return;

  pendingChoice = choice;
  const prize = PRIZES[choice];

  // Populate modal text
  chosenPrizeLabel.textContent = prize.label;
  modalIcon.textContent        = prize.icon;

  // Highlight the selected card
  document.querySelectorAll('.prize-card').forEach(card => {
    card.classList.remove('selected');
  });
  document.getElementById('card-' + choice).classList.add('selected');

  // Show modal
  openModal(confirmModal);
}

// ── Close Confirmation Modal ──────────────────
function closeConfirmModal() {
  // Remove card highlight since user backed out
  if (pendingChoice && !finalChoice) {
    document.getElementById('card-' + pendingChoice).classList.remove('selected');
  }
  pendingChoice = null;
  closeModal(confirmModal);
}

// ── Confirm the choice → show success ─────────
function confirmChoice() {
  if (!pendingChoice) return;

  finalChoice = pendingChoice;
  const prize = PRIZES[finalChoice];

  // Populate success modal
  successPrizeName.textContent = prize.displayName;

  // Swap modals with a slight delay for a smooth transition
  closeModal(confirmModal);

  setTimeout(() => {
    openModal(successModal);
  }, 260);

  // Lock the card UI
  lockCards();
}

// ── Close Success Modal ───────────────────────
function closeSuccessModal() {
  closeModal(successModal);
}

// ── Lock cards once a final choice is made ────
function lockCards() {
  document.querySelectorAll('.prize-card').forEach(card => {
    card.style.pointerEvents = 'none';
    card.style.opacity       = '0.55';
  });

  // Keep chosen card fully visible
  const chosen = document.getElementById('card-' + finalChoice);
  chosen.style.opacity       = '1';
  chosen.style.pointerEvents = 'auto';
  chosen.style.borderColor   = 'var(--purple-400)';

  // Add a "Selected ✓" badge to the chosen card's button
  const btn = chosen.querySelector('.choose-btn span');
  btn.textContent = '✓ Selected';
}

// ── Modal helpers ─────────────────────────────
function openModal(overlay) {
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
  trapFocus(overlay);
}

function closeModal(overlay) {
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}

// ── Close modals on overlay click ────────────
confirmModal.addEventListener('click', function (e) {
  if (e.target === confirmModal) closeConfirmModal();
});

successModal.addEventListener('click', function (e) {
  if (e.target === successModal) closeSuccessModal();
});

// ── Close modals on Escape ────────────────────
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (confirmModal.classList.contains('active')) closeConfirmModal();
    if (successModal.classList.contains('active')) closeSuccessModal();
  }
});

// ── Textarea character counter ─────────────────
notesField.addEventListener('input', function () {
  charCount.textContent = this.value.length;
});

// ── Basic focus trap for accessibility ─────────
function trapFocus(element) {
  const focusable = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  if (!focusable.length) return;
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  element.addEventListener('keydown', function handler(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) { e.preventDefault(); last.focus(); }
    } else {
      if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
    }
    // Remove listener when modal closes
    if (!element.classList.contains('active')) {
      element.removeEventListener('keydown', handler);
    }
  });

  // Auto-focus first button
  setTimeout(() => first && first.focus(), 50);
}

// ── Subtle card entrance animation ─────────────
(function initCardAnimations() {
  const cards = document.querySelectorAll('.prize-card');
  cards.forEach((card, i) => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(32px)';
    card.style.transition = 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.4s, box-shadow 0.4s';
    setTimeout(() => {
      card.style.opacity   = '1';
      card.style.transform = 'translateY(0)';
    }, 400 + i * 160);
  });
})();

// ── Replace broken SVG images with fallback illustrations ──
// (Fallback in case CDN images don't load)
document.getElementById('laptopImg').addEventListener('error', function () {
  this.replaceWith(buildFallbackSVG('laptop'));
});
document.getElementById('tabletImg').addEventListener('error', function () {
  this.replaceWith(buildFallbackSVG('tablet'));
});

function buildFallbackSVG(type) {
  const ns  = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 200 140');
  svg.setAttribute('class', 'prize-image');
  svg.style.maxWidth  = '180px';
  svg.style.maxHeight = '160px';

  if (type === 'laptop') {
    svg.innerHTML = `
      <rect x="20" y="20" width="160" height="100" rx="8" fill="none" stroke="#a855f7" stroke-width="2"/>
      <rect x="28" y="28" width="144" height="84" rx="4" fill="rgba(124,58,237,0.15)"/>
      <rect x="10" y="120" width="180" height="8" rx="4" fill="none" stroke="#a855f7" stroke-width="2"/>
      <rect x="80" y="118" width="40" height="4" rx="2" fill="rgba(168,85,247,0.4)"/>
      <text x="100" y="75" text-anchor="middle" fill="#c084fc" font-size="28" font-family="serif">⊞</text>`;
  } else {
    svg.innerHTML = `
      <rect x="55" y="10" width="90" height="120" rx="10" fill="none" stroke="#a855f7" stroke-width="2"/>
      <rect x="63" y="20" width="74" height="96" rx="4" fill="rgba(124,58,237,0.15)"/>
      <circle cx="100" cy="122" r="4" fill="none" stroke="#a855f7" stroke-width="1.5"/>
      <text x="100" y="72" text-anchor="middle" fill="#c084fc" font-size="28" font-family="serif">⬜</text>`;
  }

  return svg;
}
