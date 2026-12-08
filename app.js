(() => {
  'use strict';
  const app = document.querySelector('#app');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'sela-studio-demo-v1';
  const empty = () => ({ bookings: [], blocks: [] });
  let store = empty();
  let persistent = true;
  let page = '';
  let bookedCode = '';
  let feedback = '';
  let galleryTimer = 0;
  let transitionTimer = 0;
  let appReady = false;
  const draft = { packageId: '', day: '', time: '', name: '', phone: '', people: 1 };
  const photos = [
    { kind: 'solo', name: 'Sendiri juga seru', alt: 'Seorang perempuan tertawa sambil memegang remote kamera', border: '' },
    { kind: 'duo', name: 'Bareng bestie', alt: 'Dua sahabat berpose punggung bertemu di depan latar hijau', border: 'film-pink' },
    { kind: 'group', name: 'Ramean, gas cuy!', alt: 'Empat teman berpose lucu di depan latar kuning', border: 'film-yellow' },
    { kind: 'bouquet', name: 'Foto formal bisa', alt: 'Seorang laki-laki berpose membawa buket bunga', border: 'film-red' }
  ];
  const displayStatus = { pending: 'Menunggu DP', confirmed: 'Terkonfirmasi', cancelled: 'Dibatalkan', expired: 'Kedaluwarsa' };
  const formatDay = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' });
  const shortDay = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'Asia/Jakarta' });
  const formatClock = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  const dateValue = day => new Date(day + 'T12:00:00+07:00');
  const rupiah = amount => 'Rp' + amount.toLocaleString('id-ID');
  const packFor = id => Sela.packages.find(pack => pack.id === id);
  const slotLabel = time => time.replace(':', '.');
  const escapeText = value => String(value ?? '').replace(/[&<>"']/g, char => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));

  function syncStore() {
    if (!persistent) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && Array.isArray(saved.bookings) && Array.isArray(saved.blocks)) store = saved;
    } catch {
      persistent = false;
    }
  }

  function saveStore() {
    if (!persistent) return;
    try {
      localStorage.setItem(key, JSON.stringify(store));
    } catch {
      persistent = false;
    }
  }

  function href(label, route, className = 'primary') {
    return '<a class="' + className + '" href="#' + route + '">' + label + '</a>';
  }

  function priceSummary(pack, schedule) {
    return `<div class="ticket summary"><div><strong>${pack.name}</strong><p>${rupiah(pack.price)} · DP ${rupiah(pack.price / 2)}</p>${schedule ? '<small>' + schedule + '</small>' : ''}</div><img src="./assets/logo.webp" width="55" height="50" alt=""></div>`;
  }

  function home() {
    return `<section class="page home">
      <div class="hero-copy"><h1>Jepret<br>sesukamu.</h1>
        <p>Ruang privat, kamera siap, dan kamu yang pegang remote.</p>
        <div class="actions">${href('Pilih paket <span aria-hidden="true">→</span>', 'paket', 'primary cta-paket')}</div>
      </div>
      <section class="gallery" aria-label="Contoh foto Sela">
        <div class="photo-props" aria-hidden="true">
          <img class="prop-glasses" src="./assets/prop-kacamata.webp?v=1" alt="">
          <img class="prop-hat" src="./assets/prop-topi.webp?v=1" alt="">
          <img class="prop-bow" src="./assets/prop-dasi.webp?v=1" alt="">
        </div>
        <div class="gallery-window">${photos.map((item, index) => `<figure class="polaroid ${item.border}${index === 0 ? ' active' : ''}" data-photo="${item.kind}" aria-hidden="${index !== 0}"><img src="./assets/foto-${index + 1}.webp" width="623" height="623" ${index === 0 ? 'fetchpriority="high"' : ''} alt="${item.alt}"><figcaption>${item.name}</figcaption></figure>`).join('')}</div>
        <button class="gallery-pause" type="button">Jeda galeri</button>
      </section>
      <ul class="studio-facts" aria-label="Fasilitas sesi">
        <li><img src="./assets/ikon-durasi.webp?v=1" alt=""><strong>${Sela.sessionMinutes} menit</strong><span>per sesi</span></li>
        <li><img src="./assets/ikon-orang.webp?v=1" alt=""><strong>1–4 orang</strong><span>per ruangan</span></li>
        <li><img src="./assets/ikon-foto.webp?v=1" alt=""><strong>Digital + cetak</strong><span>di semua paket</span></li>
      </ul>
    </section>`;
  }

  function packages() {
    return `<section class="page paket-page">${href('← Beranda', 'home', 'back')}<h1>Pilih paket</h1>
      <p>${Sela.sessionMinutes} menit per sesi · Semua foto digital</p>
      <div class="tickets" aria-label="Paket foto">${Sela.packages.map(pack => `
        <button class="ticket package-ticket" type="button" data-package="${pack.id}" aria-pressed="${draft.packageId === pack.id}">
          <strong>${pack.name}</strong><b>${rupiah(pack.price)}</b><small>${pack.people === 1 ? '1 orang' : 'Maks. ' + pack.people + ' orang'} · ${pack.prints} cetak 4R</small>
        </button>`).join('')}</div>
      <button class="primary wide" data-route="jadwal" ${draft.packageId ? '' : 'disabled'}>Pilih jadwal <span aria-hidden="true">→</span></button>
    </section>`;
  }

  function schedule() {
    const now = Date.now();
    const currentDays = Sela.days(new Date(now));
    if (!currentDays.includes(draft.day)) {
      draft.day = currentDays.find(day => Sela.times.some(time => Sela.availability(store, day, time, now) === 'available')) || currentDays[0];
      draft.time = '';
    }
    if (draft.time && Sela.availability(store, draft.day, draft.time, now) !== 'available') draft.time = '';
    return `<section class="page jadwal-page"><div class="schedule-title">${href('← Ganti paket', 'paket', 'back')}<h1>Pilih jadwal</h1></div>
      <div class="schedule-controls">
        <h2>${formatDay.format(dateValue(draft.day))}</h2>
        <div class="date-grid" aria-label="Tanggal">${currentDays.map(day => `<button data-day="${day}" aria-pressed="${draft.day === day}" aria-label="${formatDay.format(dateValue(day))}"><small>${shortDay.format(dateValue(day))}</small>${Number(day.slice(-2))}</button>`).join('')}</div>
        <p class="schedule-time-label"><strong>Waktu (WIB)</strong><small class="muted">${Sela.sessionMinutes} menit per sesi</small></p>
        <div class="time-grid" aria-label="Jam sesi">${Sela.times.map(time => {
          const available = Sela.availability(store, draft.day, time, now) === 'available';
          return `<button data-time="${time}" aria-pressed="${draft.time === time}" ${available ? '' : 'disabled aria-label="' + slotLabel(time) + ' tidak tersedia"'}>${slotLabel(time)}</button>`;
        }).join('')}</div>
        <small class="muted">Jam yang dicoret sudah lewat, dipesan, atau diblokir.</small>
      </div>
      ${priceSummary(packFor(draft.packageId), draft.time ? slotLabel(draft.time) + ' WIB' : '')}
      <p class="alert" role="alert">${escapeText(feedback)}</p>
      <button class="primary wide" data-route="detail" ${draft.time ? '' : 'disabled'}>Lanjut booking <span aria-hidden="true">→</span></button>
    </section>`;
  }

  function customerFields(pack, values = {}) {
    return `<label>Nama <input name="name" value="${escapeText(values.name)}" maxlength="60" autocomplete="name" required></label>
      <label>Nomor WhatsApp <input name="phone" type="tel" inputmode="tel" value="${escapeText(values.phone)}" autocomplete="tel" required></label>
      <label>Jumlah orang <input name="people" type="number" inputmode="numeric" min="1" max="${pack ? pack.people : 4}" value="${values.people || 1}" required></label>`;
  }

  function details() {
    const pack = packFor(draft.packageId);
    return `<section class="page detail-page">${href('← Ubah jadwal', 'jadwal', 'back')}<h1>Detail booking</h1>
      ${priceSummary(pack, formatDay.format(dateValue(draft.day)) + ' · ' + slotLabel(draft.time) + ' WIB')}
      <form class="form-stack" data-form="booking">
        <div class="demo-helper"><small class="muted">Simulasi booking</small><button class="secondary" type="button" data-example>Isi data contoh</button></div>
        ${customerFields(pack, draft)}
        <p class="alert" role="alert">${escapeText(feedback)}</p>
        <button class="primary wide" type="submit">Kirim booking</button>
      </form></section>`;
  }

  function bookingCard(booking) {
    const pack = packFor(booking.packageId);
    const state = Sela.status(booking);
    return `<article class="panel">
      <p class="status-tag">${displayStatus[state]}</p><h2>${escapeText(booking.code)}</h2>
      <dl class="details"><div><dt>Paket</dt><dd>${pack.name} · ${booking.people} orang</dd></div>
        <div><dt>Jadwal</dt><dd>${formatDay.format(dateValue(booking.day))} · ${slotLabel(booking.time)} WIB</dd></div>
        <div><dt>DP</dt><dd>${rupiah(pack.price / 2)}</dd></div>
      </dl>
      ${state === 'pending' ? `<p class="muted">Slot ditahan hingga ${formatClock.format(new Date(booking.expiresAt))} WIB. Admin demo dapat menyimulasikan konfirmasi DP.</p>` : ''}
      ${state === 'confirmed' ? '<p class="muted">Datang 10 menit sebelum sesi dan tunjukkan kode booking.</p>' : ''}
      ${state === 'pending' || state === 'confirmed' ? `<div class="actions"><button class="secondary" type="button" data-copy="${escapeText(booking.code)}">Salin kode</button></div>` : ''}
    </article>`;
  }

  function statusPage() {
    const booking = store.bookings.find(item => item.code === bookedCode);
    return `<section class="page">${href('← Beranda', 'home', 'back')}<h1>Cek booking</h1>
      <form class="form-stack" data-form="lookup">
        <label>Kode booking <input name="code" placeholder="SELA-…" value="${escapeText(bookedCode)}" required autocapitalize="characters" maxlength="22"></label>
        <button type="submit" class="primary">Cek status</button>
      </form>
      <p class="alert" role="status">${escapeText(feedback || (bookedCode && !booking ? 'Kode ini belum ditemukan di demo ini.' : ''))}</p>
      ${booking ? bookingCard(booking) : ''}
    </section>`;
  }

  function admin() {
    const ordered = [...store.bookings].sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
    const slotFields = `<label>Tanggal <select name="day">${Sela.days().map(day => `<option value="${day}">${formatDay.format(dateValue(day))}</option>`).join('')}</select></label>
      <label>Jam <select name="time">${Sela.times.map(time => `<option value="${time}">${slotLabel(time)} WIB</option>`).join('')}</select></label>`;
    return `<section class="page">${href('← Beranda', 'home', 'back')}<h1>Admin studio</h1>
      <p class="muted">Simulasi lokal. Jadwal dan booking tersimpan di browser ini.</p>
      <p class="alert" role="status">${escapeText(feedback)}</p>
      <section class="form-stack"><h2>Daftar booking</h2>
        ${ordered.length ? ordered.map(booking => {
          const state = Sela.status(booking);
          return `<article class="panel"><strong>${escapeText(booking.code)} · ${escapeText(booking.name)}</strong><p>${formatDay.format(dateValue(booking.day))} · ${slotLabel(booking.time)} WIB · ${packFor(booking.packageId).name}</p><p class="status-tag">${displayStatus[state]}</p>
            <div class="actions">${state === 'pending' ? `<button class="primary" data-confirm="${booking.code}">Konfirmasi DP demo</button>` : ''}${state === 'pending' || state === 'confirmed' ? `<button class="secondary" data-cancel="${booking.code}">Batalkan</button>` : ''}</div>
          </article>`;
        }).join('') : '<p class="muted">Belum ada booking. Coba buat satu dari halaman pelanggan.</p>'}
      </section>
      <details class="panel"><summary>Tambah booking manual</summary>
        <form class="form-stack" data-form="manual">
          <label>Paket <select name="packageId">${Sela.packages.map(pack => `<option value="${pack.id}">${pack.name}</option>`).join('')}</select></label>
          ${slotFields}${customerFields(null)}
          <button class="primary" type="submit">Simpan booking manual</button>
          <p class="alert" role="alert"></p>
        </form></details>
      <details class="panel"><summary>Kelola slot yang diblokir</summary>
        <form class="form-stack" data-form="block">${slotFields}<button class="primary" type="submit">Blokir jam</button><p class="alert" role="alert"></p></form>
        ${store.blocks.filter(block => Sela.days().includes(block.slice(0, 10))).map(block => `<div class="actions"><span>${formatDay.format(dateValue(block.slice(0, 10)))} · ${slotLabel(block.slice(11))}</span><button class="secondary" data-unblock="${block}">Buka kembali</button></div>`).join('')}
      </details>
    </section>`;
  }

  const screens = { home, paket: packages, jadwal: schedule, detail: details, status: statusPage, admin };
  function route() {
    const requested = location.hash.slice(1);
    if (!Object.hasOwn(screens, requested)) return 'home';
    if (['jadwal', 'detail'].includes(requested) && !packFor(draft.packageId)) return 'paket';
    if (requested === 'detail' && !draft.time) return 'jadwal';
    return requested;
  }

  function render(keepFocus = '') {
    clearInterval(galleryTimer);
    clearTimeout(transitionTimer);
    syncStore();
    page = route();
    app.innerHTML = screens[page]();
    if (page === 'home') initGallery();
    if (keepFocus) app.querySelector(keepFocus)?.focus();
  }

  function go(next) {
    feedback = '';
    if (location.hash !== '#' + next) location.hash = next;
    else render();
  }

  function initGallery() {
    const gallery = app.querySelector('.gallery');
    const windowEl = gallery.querySelector('.gallery-window');
    const slides = [...gallery.querySelectorAll('figure')];
    const props = gallery.querySelector('.photo-props');
    const pause = gallery.querySelector('.gallery-pause');
    let index = 0;
    let paused = motion.matches;
    let busy = false;
    let startX = 0;

    function setPauseLabel() {
      pause.textContent = paused ? 'Putar galeri' : 'Jeda galeri';
    }
    function resetTimer() {
      clearInterval(galleryTimer);
      if (!paused && appReady) galleryTimer = setInterval(() => {
        if (!document.hidden) show((index + 1) % slides.length);
      }, 4500);
    }
    function show(next, backward = false) {
      if (busy || next === index) return;
      const old = slides[index];
      const incoming = slides[next];
      index = next;
      old.setAttribute('aria-hidden', 'true');
      incoming.setAttribute('aria-hidden', 'false');
      if (motion.matches) {
        old.classList.remove('active');
        incoming.classList.add('active');
        return;
      }
      busy = true;
      windowEl.classList.toggle('backward', backward);
      old.classList.remove('active');
      old.classList.add('leaving');
      incoming.classList.add('entering');
      props.classList.remove('pop');
      void props.offsetWidth;
      props.classList.add('pop');
      transitionTimer = setTimeout(() => {
        old.classList.remove('leaving');
        incoming.classList.replace('entering', 'active');
        busy = false;
      }, 640);
    }
    pause.addEventListener('click', () => {
      paused = !paused;
      setPauseLabel();
      resetTimer();
    });
    windowEl.addEventListener('touchstart', event => { startX = event.changedTouches[0].screenX; }, { passive: true });
    windowEl.addEventListener('touchend', event => {
      const distance = event.changedTouches[0].screenX - startX;
      if (Math.abs(distance) > 50) {
        show((index + (distance > 0 ? slides.length - 1 : 1)) % slides.length, distance > 0);
        resetTimer();
      }
    }, { passive: true });
    setPauseLabel();
    resetTimer();
  }

  app.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const data = button.dataset;
    if (data.route) return go(data.route);
    if (data.package) {
      draft.packageId = data.package;
      if (draft.people > packFor(data.package).people) draft.people = 1;
      for (const choice of app.querySelectorAll('[data-package]')) {
        choice.setAttribute('aria-pressed', String(choice === button));
        choice.classList.remove('pop');
      }
      button.classList.add('pop');
      app.querySelector('[data-route]').disabled = false;
    } else if (data.day) {
      if (draft.day !== data.day) draft.time = '';
      draft.day = data.day;
      feedback = '';
      render(`[data-day="${data.day}"]`);
    } else if (data.time) {
      draft.time = data.time;
      feedback = '';
      render(`[data-time="${data.time}"]`);
    } else if ('example' in data) {
      const form = button.form;
      form.elements.name.value = 'Nara Contoh';
      form.elements.phone.value = '081234567890';
      form.elements.people.value = Math.min(2, packFor(draft.packageId).people);
    } else if (data.copy) {
      try {
        await navigator.clipboard.writeText(data.copy);
        feedback = 'Kode booking disalin.';
      } catch {
        feedback = 'Kode booking: ' + data.copy;
      }
      render('[data-copy]');
    } else if (data.confirm || data.cancel || data.unblock) {
      syncStore();
      if (data.unblock) {
        store.blocks = store.blocks.filter(block => block !== data.unblock);
        feedback = 'Slot dibuka kembali.';
      } else {
        const booking = store.bookings.find(item => item.code === (data.confirm || data.cancel));
        if (!booking) return;
        const state = Sela.status(booking);
        if (data.confirm && state === 'pending') {
          booking.status = 'confirmed';
          feedback = 'DP demo dikonfirmasi.';
        } else if (data.cancel && ['pending', 'confirmed'].includes(state)) {
          booking.status = 'cancelled';
          feedback = 'Booking dibatalkan. Slot tersedia kembali jika waktunya belum lewat.';
        } else {
          feedback = 'Status booking sudah berubah.';
        }
      }
      saveStore();
      render();
    }
  });

  app.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const values = Object.fromEntries(new FormData(form));
    const action = form.dataset.form;
    syncStore();
    if (action === 'lookup') {
      bookedCode = values.code.trim().toUpperCase();
      feedback = '';
      return render();
    }
    try {
      if (action === 'block') {
        if (Sela.availability(store, values.day, values.time) !== 'available') throw new Error('Slot tidak tersedia untuk diblokir.');
        store.blocks.push(values.day + ' ' + values.time);
        feedback = 'Slot diblokir.';
      } else {
        const input = action === 'booking' ? { ...draft, ...values } : values;
        input.people = Number(input.people);
        if (action === 'booking') Object.assign(draft, input);
        const booking = Sela.makeBooking(store, input);
        saveStore();
        if (action === 'booking') {
          bookedCode = booking.code;
          draft.time = '';
          return go('status');
        }
        feedback = 'Booking manual ditambahkan.';
      }
      saveStore();
      render();
    } catch (error) {
      form.querySelector('[role="alert"]').textContent = error.message;
    }
  });

  addEventListener('hashchange', () => {
    feedback = '';
    render();
    app.focus();
    document.querySelector('.app-shell').scrollTo(0, 0);
    scrollTo(0, 0);
  });
  addEventListener('storage', event => {
    if (event.key === key && ['jadwal', 'status', 'admin'].includes(page)) render();
  });
  setInterval(() => {
    if (page === 'jadwal' && !app.contains(document.activeElement)) render();
    if (['status', 'admin'].includes(page) && !app.contains(document.activeElement) &&
        !app.querySelector('details[open]') && store.bookings.some(booking =>
          booking.status === 'pending' && booking.expiresAt <= Date.now() && booking.expiresAt > Date.now() - 15000)) render();
  }, 15000);

  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const preload = src => {
    const image = new Image();
    image.src = src;
    return image.decode().catch(() => {});
  };
  async function opening() {
    const splash = document.querySelector('#splash');
    const shell = document.querySelector('.app-shell');
    const stage = splash.querySelector('.splash-logo');
    shell.inert = true;
    const logoSrc = motion.matches ? './assets/logo.webp' : './assets/logo-klik.webp';
    await Promise.all([delay(motion.matches ? 160 : 470), Promise.race([preload(logoSrc), delay(1200)])]);
    splash.querySelector('.splash-loading').hidden = true;
    splash.setAttribute('aria-label', 'Membuka Sela');
    const logo = document.createElement('img');
    logo.alt = 'Logo kamera Sela';
    logo.src = logoSrc;
    logo.addEventListener('error', () => { logo.src = './assets/logo.webp'; }, { once: true });
    stage.append(logo);
    stage.hidden = false;
    await delay(motion.matches ? 240 : 3200);
    splash.classList.add('exit');
    await delay(motion.matches ? 10 : 400);
    splash.remove();
    shell.inert = false;
    appReady = true;
    render();
  }

  render();
  opening();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
