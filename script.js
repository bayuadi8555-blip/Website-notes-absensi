/* ==========================================================================
   PROJECT: DIGITAL CLASSROOM TOOLS — JAPANESE MODERN (SAKURA BLUE EDITION)
   Developer: Adi Nugroho
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     CONSTANTS & SAFE STORAGE HELPERS
     ======================================================================== */
  const STORAGE_KEYS = {
    NOTES: 'dct_sakura_notes_v1',
    STUDENT_NAMES: 'dct_sakura_student_names_v1',
    ATTENDANCE_RECORDS: 'dct_sakura_attendance_records_v1',
    CLASS_NAME: 'dct_sakura_class_name_v1'
  };

  const TOTAL_STUDENTS = 37;
  const ATTENDANCE_STATUSES = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

  const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const BULAN_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  function safeGetStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      console.error(`Gagal membaca LocalStorage (${key}):`, error);
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Gagal menyimpan ke LocalStorage (${key}):`, error);
      showToast('Peringatan: Penyimpanan browser penuh atau dibatasi.');
      return false;
    }
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatIndonesianDate(dateObj) {
    const dayName = HARI_ID[dateObj.getDay()];
    const dayNum = dateObj.getDate();
    const monthName = BULAN_ID[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${dayName}, ${dayNum} ${monthName} ${year}`;
  }

  function formatISODateToReadable(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return isoStr || '-';
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return formatIndonesianDate(dt);
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.textContent = message;
    container.appendChild(toast);

    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      window.setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 240);
    }, 2800);
  }

  /* ========================================================================
     10. BACKGROUND SCENERY (SAKURA PETALS & BLUE LIGHT PARTICLES)
     ======================================================================== */
  function initSceneryEffects() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const sakuraContainer = document.getElementById('sakura-container');
    const particlesContainer = document.getElementById('particles-container');

    if (sakuraContainer) {
      const petalCount = window.innerWidth < 640 ? 12 : 22;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < petalCount; i++) {
        const petal = document.createElement('span');
        petal.className = 'sakura-petal';
        const size = (Math.random() * 7 + 9).toFixed(1);
        const left = (Math.random() * 100).toFixed(2);
        const duration = (Math.random() * 7 + 9).toFixed(2);
        const delay = (-Math.random() * 14).toFixed(2);
        const sway = (Math.random() * 70 - 35).toFixed(0);
        const opacity = (Math.random() * 0.35 + 0.45).toFixed(2);

        petal.style.left = `${left}%`;
        petal.style.setProperty('--s-size', `${size}px`);
        petal.style.setProperty('--s-dur', `${duration}s`);
        petal.style.setProperty('--s-delay', `${delay}s`);
        petal.style.setProperty('--s-sway', `${sway}px`);
        petal.style.setProperty('--s-opacity', opacity);
        fragment.appendChild(petal);
      }
      sakuraContainer.appendChild(fragment);
    }

    if (particlesContainer) {
      const particleCount = window.innerWidth < 640 ? 14 : 26;
      const fragment = document.createDocumentFragment();
      for (let i = 0; i < particleCount; i++) {
        const dot = document.createElement('span');
        dot.className = 'blue-particle';
        const size = (Math.random() * 4 + 3).toFixed(1);
        const left = (Math.random() * 100).toFixed(2);
        const top = (Math.random() * 88).toFixed(2);
        const dur = (Math.random() * 5 + 5).toFixed(2);
        const delay = (-Math.random() * 8).toFixed(2);
        const dx = (Math.random() * 30 - 15).toFixed(0);
        const dy = (Math.random() * -36 - 10).toFixed(0);

        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${left}%`;
        dot.style.top = `${top}%`;
        dot.style.setProperty('--p-dur', `${dur}s`);
        dot.style.setProperty('--p-delay', `${delay}s`);
        dot.style.setProperty('--p-dx', `${dx}px`);
        dot.style.setProperty('--p-dy', `${dy}px`);
        fragment.appendChild(dot);
      }
      particlesContainer.appendChild(fragment);
    }
  }

  /* ========================================================================
     4. NAVBAR, HAMBURGER MENU & ACTIVE SECTION OBSERVER
     ======================================================================== */
  function initNavigation() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (hamburgerBtn && navMenu) {
      hamburgerBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('is-open');
        hamburgerBtn.classList.toggle('is-open', isOpen);
        hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('click', (event) => {
        if (
          navMenu.classList.contains('is-open') &&
          !navMenu.contains(event.target) &&
          !hamburgerBtn.contains(event.target)
        ) {
          navMenu.classList.remove('is-open');
          hamburgerBtn.classList.remove('is-open');
          hamburgerBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.forEach((item) => item.classList.remove('active'));
        link.classList.add('active');

        if (navMenu && hamburgerBtn && navMenu.classList.contains('is-open')) {
          navMenu.classList.remove('is-open');
          hamburgerBtn.classList.remove('is-open');
          hamburgerBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    const sectionIds = ['home', 'digital-clock', 'live-clock', 'notes', 'attendance', 'calculator'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const activeId = entry.target.id;
              navLinks.forEach((link) => {
                const isMatch = link.getAttribute('data-section') === activeId;
                link.classList.toggle('active', isMatch);
              });
            }
          });
        },
        {
          rootMargin: '-25% 0px -55% 0px',
          threshold: 0.05
        }
      );

      sections.forEach((sec) => observer.observe(sec));
    }
  }

  /* ========================================================================
     5 & 6. DIGITAL CLOCK & REAL-TIME CONTINUOUS ANALOG CLOCK
     ======================================================================== */
  function initClocks() {
    const heroDateEl = document.getElementById('hero-date');
    const heroTimeEl = document.getElementById('hero-time');

    const dcDayEl = document.getElementById('dc-day');
    const dcHoursEl = document.getElementById('dc-hours');
    const dcMinutesEl = document.getElementById('dc-minutes');
    const dcSecondsEl = document.getElementById('dc-seconds');
    const dcFullDateEl = document.getElementById('dc-full-date');
    const dcMetaDayEl = document.getElementById('dc-meta-day');
    const dcMetaMonthEl = document.getElementById('dc-meta-month');
    const dcMetaYearEl = document.getElementById('dc-meta-year');

    const analogHourEl = document.getElementById('analog-hour');
    const analogMinuteEl = document.getElementById('analog-minute');
    const analogSecondEl = document.getElementById('analog-second');
    const analogReadoutEl = document.getElementById('analog-readout-time');
    const clockMarkersEl = document.getElementById('clock-markers');
    const analogFaceEl = document.getElementById('analog-clock-face');

    // Build 60 minute/hour markers on analog dial
    if (clockMarkersEl && analogFaceEl) {
      const updateDialRadius = () => {
        const radius = analogFaceEl.offsetWidth / 2;
        clockMarkersEl.style.setProperty('--clock-radius', `${radius}px`);
      };

      const frag = document.createDocumentFragment();
      for (let i = 0; i < 60; i++) {
        const tick = document.createElement('span');
        tick.className = i % 5 === 0 ? 'clock-tick major' : 'clock-tick';
        tick.style.setProperty('--deg', `${i * 6}deg`);
        frag.appendChild(tick);
      }
      clockMarkersEl.appendChild(frag);
      updateDialRadius();
      window.addEventListener('resize', updateDialRadius);
    }

    let lastSecond = -1;

    function updateDigitalDisplays(now) {
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      const timeStr = `${hours}:${minutes}:${seconds}`;

      const dayName = HARI_ID[now.getDay()];
      const dateNum = now.getDate();
      const monthName = BULAN_ID[now.getMonth()];
      const yearNum = now.getFullYear();

      if (heroTimeEl) heroTimeEl.textContent = timeStr;
      if (heroDateEl) heroDateEl.textContent = `${dayName}, ${dateNum} ${monthName} ${yearNum}`;

      if (dcHoursEl && dcHoursEl.textContent !== hours) {
        dcHoursEl.textContent = hours;
      }
      if (dcMinutesEl && dcMinutesEl.textContent !== minutes) {
        dcMinutesEl.textContent = minutes;
      }
      if (dcSecondsEl) {
        dcSecondsEl.textContent = seconds;
        dcSecondsEl.classList.remove('tick-pop');
        void dcSecondsEl.offsetWidth;
        dcSecondsEl.classList.add('tick-pop');
      }

      if (dcDayEl) dcDayEl.textContent = dayName;
      if (dcFullDateEl) dcFullDateEl.textContent = `${dateNum} ${monthName} ${yearNum}`;
      if (dcMetaDayEl) dcMetaDayEl.textContent = dayName;
      if (dcMetaMonthEl) dcMetaMonthEl.textContent = monthName;
      if (dcMetaYearEl) dcMetaYearEl.textContent = String(yearNum);
      if (analogReadoutEl) analogReadoutEl.textContent = timeStr;
    }

    function animateClocks() {
      const now = new Date();
      const ms = now.getMilliseconds();
      const sec = now.getSeconds();
      const min = now.getMinutes();
      const hr = now.getHours() % 12;

      // Smooth continuous rotation angles
      const secondDeg = (sec + ms / 1000) * 6;
      const minuteDeg = (min + sec / 60 + ms / 60000) * 6;
      const hourDeg = (hr + min / 60 + sec / 3600) * 30;

      if (analogSecondEl) analogSecondEl.style.transform = `rotate(${secondDeg}deg)`;
      if (analogMinuteEl) analogMinuteEl.style.transform = `rotate(${minuteDeg}deg)`;
      if (analogHourEl) analogHourEl.style.transform = `rotate(${hourDeg}deg)`;

      if (sec !== lastSecond) {
        lastSecond = sec;
        updateDigitalDisplays(now);
      }

      window.requestAnimationFrame(animateClocks);
    }

    updateDigitalDisplays(new Date());
    window.requestAnimationFrame(animateClocks);
  }

  /* ========================================================================
     7. DIGITAL STICKY NOTES (CRUD + SEARCH + LOCALSTORAGE)
     ======================================================================== */
  function initNotesApp() {
    const noteForm = document.getElementById('note-form');
    const formTitleEl = document.getElementById('note-form-title');
    const editIdInput = document.getElementById('note-edit-id');
    const titleInput = document.getElementById('note-title-input');
    const contentInput = document.getElementById('note-content-input');
    const submitBtn = document.getElementById('note-submit-btn');
    const cancelEditBtn = document.getElementById('note-cancel-edit-btn');
    const searchInput = document.getElementById('note-search-input');
    const notesGrid = document.getElementById('notes-grid');
    const countBadge = document.getElementById('notes-count-badge');

    const defaultNotes = [
      {
        id: 'note-welcome-1',
        title: 'Agenda Pembukaan Kelas',
        content: '1. Berdoa bersama sebelum pelajaran dimulai.\n2. Pengecekan kehadiran 37 siswa.\n3. Review materi pertemuan sebelumnya.',
        color: 'cyan',
        createdAt: formatIndonesianDate(new Date()),
        updatedAt: formatIndonesianDate(new Date())
      },
      {
        id: 'note-welcome-2',
        title: 'Pengingat Tugas Kelompok',
        content: 'Pengumpulan proyek literasi digital paling lambat hari Jumat pukul 14.00 WIB.',
        color: 'sakura',
        createdAt: formatIndonesianDate(new Date()),
        updatedAt: formatIndonesianDate(new Date())
      }
    ];

    let notes = safeGetStorage(STORAGE_KEYS.NOTES, null);
    if (!Array.isArray(notes)) {
      notes = defaultNotes;
      safeSetStorage(STORAGE_KEYS.NOTES, notes);
    }

    function getSelectedColor() {
      const checked = noteForm.querySelector('input[name="noteColor"]:checked');
      return checked ? checked.value : 'blue';
    }

    function setSelectedColor(color) {
      const target = noteForm.querySelector(`input[name="noteColor"][value="${color}"]`);
      if (target) target.checked = true;
    }

    function resetNoteForm() {
      editIdInput.value = '';
      titleInput.value = '';
      contentInput.value = '';
      setSelectedColor('blue');
      formTitleEl.textContent = 'Tambah Catatan Baru';
      submitBtn.textContent = 'Simpan Catatan';
      cancelEditBtn.classList.add('hidden');
    }

    function formatTimestampNow() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      return `${formatIndonesianDate(now)} • ${hh}:${mm}`;
    }

    function renderNotes() {
      const query = (searchInput.value || '').trim().toLowerCase();
      const filtered = notes.filter((note) => {
        return (
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
        );
      });

      countBadge.textContent = `${filtered.length} Catatan`;
      notesGrid.textContent = '';

      if (filtered.length === 0) {
        const emptyBox = document.createElement('div');
        emptyBox.className = 'empty-notes-state';
        emptyBox.textContent = query
          ? 'Tidak ada catatan yang cocok dengan pencarian Anda.'
          : 'Belum ada catatan tersimpan. Tambahkan catatan pertama di atas.';
        notesGrid.appendChild(emptyBox);
        return;
      }

      const frag = document.createDocumentFragment();
      filtered.forEach((note) => {
        const card = document.createElement('article');
        const validColors = ['blue', 'cyan', 'white', 'sakura'];
        const safeColor = validColors.includes(note.color) ? note.color : 'blue';
        card.className = `sticky-note note-${safeColor}`;

        const topWrap = document.createElement('div');
        const titleEl = document.createElement('h4');
        titleEl.className = 'sticky-note-title';
        titleEl.textContent = note.title;

        const bodyEl = document.createElement('p');
        bodyEl.className = 'sticky-note-body';
        bodyEl.textContent = note.content;

        topWrap.appendChild(titleEl);
        topWrap.appendChild(bodyEl);

        const footerEl = document.createElement('div');
        footerEl.className = 'sticky-note-footer';

        const datesEl = document.createElement('div');
        datesEl.className = 'sticky-note-dates';
        const createdLine = document.createElement('div');
        createdLine.textContent = `Dibuat: ${note.createdAt}`;
        const updatedLine = document.createElement('div');
        updatedLine.textContent = `Diperbarui: ${note.updatedAt}`;
        datesEl.appendChild(createdLine);
        datesEl.appendChild(updatedLine);

        const actionsEl = document.createElement('div');
        actionsEl.className = 'sticky-note-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'note-action-btn note-edit-btn';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => {
          editIdInput.value = note.id;
          titleInput.value = note.title;
          contentInput.value = note.content;
          setSelectedColor(safeColor);
          formTitleEl.textContent = 'Edit Catatan';
          submitBtn.textContent = 'Perbarui Catatan';
          cancelEditBtn.classList.remove('hidden');
          titleInput.focus();
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'note-action-btn note-delete-btn';
        deleteBtn.textContent = 'Hapus';
        deleteBtn.addEventListener('click', () => {
          const confirmed = window.confirm(`Hapus catatan "${note.title}"?`);
          if (!confirmed) return;
          notes = notes.filter((item) => item.id !== note.id);
          safeSetStorage(STORAGE_KEYS.NOTES, notes);
          if (editIdInput.value === note.id) {
            resetNoteForm();
          }
          renderNotes();
          showToast('Catatan berhasil dihapus.');
        });

        actionsEl.appendChild(editBtn);
        actionsEl.appendChild(deleteBtn);

        footerEl.appendChild(datesEl);
        footerEl.appendChild(actionsEl);

        card.appendChild(topWrap);
        card.appendChild(footerEl);
        frag.appendChild(card);
      });

      notesGrid.appendChild(frag);
    }

    noteForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = titleInput.value.trim();
      const content = contentInput.value.trim();
      const color = getSelectedColor();

      if (!title || !content) {
        showToast('Judul dan isi catatan tidak boleh kosong.');
        return;
      }

      const timestamp = formatTimestampNow();
      const editingId = editIdInput.value;

      if (editingId) {
        notes = notes.map((item) => {
          if (item.id === editingId) {
            return {
              ...item,
              title,
              content,
              color,
              updatedAt: timestamp
            };
          }
          return item;
        });
        safeSetStorage(STORAGE_KEYS.NOTES, notes);
        resetNoteForm();
        
