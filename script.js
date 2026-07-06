// =========================================================
// Selamat Ulang Tahun, Anggy — interaksi halaman
// =========================================================

// Pertanyaan gerbang, berurutan. Ganti "answer" sesuai jawaban yang benar.
// Untuk tanggal, tulis format tanggal-bulan-tahun (boleh nama bulan atau angka).
// Untuk pertanyaan teks biasa, huruf besar/kecil dan spasi berlebih tidak masalah.
const LOCK_QUESTIONS = [
  {
    question: 'Tanggal?',
    placeholder: 'contoh: 14 Februari 2024',
    type: 'date',
    answer: '29 maret 2026'
  },
  {
    question: 'Warna favorit Anggy?',
    placeholder: 'tulis warnanya...',
    type: 'text',
    answer: 'kuning'
  },
  {
    question: 'Hal yang paling Anggy suka?',
    placeholder: 'tulis jawabannya...',
    type: 'text',
    answer: 'musik'
  },
  {
    question: 'Warna favorit ku?',
    placeholder: 'tulis jawabannya...',
    type: 'text',
    answer: 'silver'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initLockScreen();
  initStars();
  initReveal();
  initEnvelope();
  initCake();

  // ---------------- Gerbang pertanyaan ----------------
  function initLockScreen() {
    const form = document.getElementById('lockForm');
    const input = document.getElementById('lockInput');
    const error = document.getElementById('lockError');
    const lockCard = document.getElementById('lockCard');
    const questionEl = document.getElementById('lockQuestion');
    const progressEl = document.getElementById('lockProgress');
    const dotsEl = document.getElementById('lockDots');
    const submitBtn = document.getElementById('lockSubmitBtn');
    if (!form || !input || !questionEl) return;

    const monthMap = {
      januari: '01', februari: '02', maret: '03', april: '04',
      mei: '05', juni: '06', juli: '07', agustus: '08',
      september: '09', oktober: '10', november: '11', desember: '12'
    };

    function normalizeDate(value) {
      let s = value.toLowerCase().trim();
      Object.keys(monthMap).forEach(name => {
        s = s.replace(new RegExp(name, 'g'), monthMap[name]);
      });
      const parts = s.match(/\d+/g) || [];
      if (parts.length < 3) return s.replace(/\D/g, '');
      let [d, m, y] = parts;
      d = d.padStart(2, '0');
      m = m.padStart(2, '0');
      if (y.length === 2) y = `20${y}`;
      return `${d}${m}${y}`;
    }

    function normalizeText(value) {
      return value.toLowerCase().trim().replace(/\s+/g, ' ');
    }

    let step = 0;

    function renderDots() {
      if (!dotsEl) return;
      dotsEl.innerHTML = '';
      LOCK_QUESTIONS.forEach((_, i) => {
        const dot = document.createElement('span');
        if (i < step) dot.classList.add('done');
        if (i === step) dot.classList.add('active');
        dotsEl.appendChild(dot);
      });
    }

    function renderStep() {
      const q = LOCK_QUESTIONS[step];
      questionEl.textContent = q.question;
      input.placeholder = q.placeholder;
      input.value = '';
      if (progressEl) progressEl.textContent = `Pertanyaan ${step + 1} dari ${LOCK_QUESTIONS.length}`;
      if (submitBtn) submitBtn.textContent = step === LOCK_QUESTIONS.length - 1 ? 'Buka' : 'Lanjut';
      renderDots();
      if (error) error.classList.add('hidden');
      input.focus();
    }

    renderStep();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = LOCK_QUESTIONS[step];
      const guess = q.type === 'date' ? normalizeDate(input.value) : normalizeText(input.value);
      const answer = q.type === 'date' ? normalizeDate(q.answer) : normalizeText(q.answer);

      if (guess && guess === answer) {
        if (error) error.classList.add('hidden');
        step += 1;
        if (step >= LOCK_QUESTIONS.length) {
          document.body.classList.remove('is-locked');
          setTimeout(() => document.body.classList.add('unlocked'), 600);
        } else {
          renderStep();
        }
      } else {
        if (error) error.classList.remove('hidden');
        if (lockCard) {
          lockCard.classList.remove('shake');
          void lockCard.offsetWidth; // reset animasi
          lockCard.classList.add('shake');
        }
        input.select();
      }
    });
  }

  // ---------------- Bintang di latar ----------------
  function initStars() {
    const sky = document.getElementById('sky');
    if (!sky) return;

    const total = window.innerWidth < 600 ? 40 : 70;

    for (let i = 0; i < total; i++) {
      const star = document.createElement('span');
      star.className = 'star';

      const size = Math.random() * 2 + 1;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.left = `${Math.random() * 100}%`;

      if (!prefersReducedMotion) {
        star.style.animationDelay = `${Math.random() * 3.5}s`;
        star.style.animationDuration = `${3 + Math.random() * 3}s`;
      } else {
        star.style.opacity = '0.5';
      }

      sky.appendChild(star);
    }
  }

  // ---------------- Reveal saat discroll ----------------
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('in-view'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    items.forEach(el => observer.observe(el));
  }

  // ---------------- Amplop / surat ----------------
  function initEnvelope() {
    const envelope = document.getElementById('envelope');
    const openBtn = document.getElementById('openEnvelopeBtn');
    const letterCard = document.getElementById('letterCard');
    if (!envelope || !openBtn || !letterCard) return;

    openBtn.addEventListener('click', () => {
      const isOpen = envelope.classList.toggle('is-open');
      openBtn.setAttribute('aria-expanded', String(isOpen));

      if (isOpen) {
        openBtn.textContent = 'Tutup lagi';
        setTimeout(() => {
          letterCard.classList.remove('hidden');
          requestAnimationFrame(() => letterCard.scrollIntoView({ behavior: 'smooth', block: 'center' }));
        }, 350);
      } else {
        openBtn.textContent = 'Ketuk amplopnya';
        letterCard.classList.add('hidden');
      }
    });
  }

  // ---------------- Kue & lilin ----------------
  function initCake() {
    const candles = Array.from(document.querySelectorAll('[data-candle]'));
    const blowAllBtn = document.getElementById('blowAllBtn');
    const wishText = document.getElementById('wishText');
    if (!candles.length) return;

    let celebrated = false;

    candles.forEach(candle => {
      candle.addEventListener('click', () => blowCandle(candle));
    });

    if (blowAllBtn) {
      blowAllBtn.addEventListener('click', () => {
        candles.forEach(candle => blowCandle(candle));
      });
    }

    function blowCandle(candle) {
      if (candle.classList.contains('out')) return;
      candle.classList.add('out');
      checkAllOut();
    }

    function checkAllOut() {
      const allOut = candles.every(c => c.classList.contains('out'));
      if (allOut && !celebrated) {
        celebrated = true;
        if (wishText) wishText.classList.add('show');
        launchConfetti();
        if (blowAllBtn) {
          blowAllBtn.textContent = 'Semua lilin padam 🤍';
          blowAllBtn.disabled = true;
        }
      }
    }
  }

  // ---------------- Confetti ----------------
  function launchConfetti() {
    const colors = ['#E3B369', '#F0AFA6', '#F8F1E7', '#6B2A4A', '#F1CB8E'];
    const container = document.createElement('div');
    container.className = 'confetti-container';
    document.body.appendChild(container);

    const total = prefersReducedMotion ? 0 : 60;

    for (let i = 0; i < total; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';

      const size = Math.random() * 8 + 5;
      piece.style.width = `${size}px`;
      piece.style.height = `${size * 0.4}px`;
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];

      const duration = 2.5 + Math.random() * 2;
      piece.style.animationDuration = `${duration}s`;
      piece.style.animationDelay = `${Math.random() * 0.6}s`;

      container.appendChild(piece);
    }

    setTimeout(() => container.remove(), 4500);
  }
});
