(function (global) {
  'use strict';
  const packages = [
    { id: 'solo', name: 'Solo', price: 59000, people: 1, prints: 1 },
    { id: 'berdua', name: 'Berdua', price: 89000, people: 2, prints: 2 },
    { id: 'ramean', name: 'Ramean', price: 129000, people: 4, prints: 4 }
  ];
  const sessionMinutes = 30;
  const openingHour = 10;
  const closingHour = 18;
  const times = Array.from({ length: (closingHour - openingHour) * 60 / sessionMinutes }, (_, index) => {
    const minutes = openingHour * 60 + index * sessionMinutes;
    return String(Math.floor(minutes / 60)) + ':' + String(minutes % 60).padStart(2, '0');
  });
  const days = (now = new Date()) => {
    const wib = new Date(now.getTime() + 7 * 3600000);
    wib.setUTCHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, index) => new Date(wib.getTime() + index * 86400000).toISOString().slice(0, 10));
  };
  const status = (booking, now = Date.now()) =>
    booking.status === 'pending' && booking.expiresAt <= now ? 'expired' : booking.status;
  const startsAt = (day, time) => Date.parse(day + 'T' + time + ':00+07:00');
  const availability = (store, day, time, now = Date.now()) => {
    if (!days(new Date(now)).includes(day) || !times.includes(time) || startsAt(day, time) <= now) return 'closed';
    if (store.blocks.includes(day + ' ' + time)) return 'blocked';
    const booking = store.bookings.find(item => item.day === day && item.time === time &&
      ['pending', 'confirmed'].includes(status(item, now)));
    return booking ? status(booking, now) : 'available';
  };
  function makeBooking(store, draft, now = Date.now()) {
    if (availability(store, draft.day, draft.time, now) !== 'available') throw new Error('Jam ini sudah tidak tersedia. Pilih jam lain.');
    const pack = packages.find(item => item.id === draft.packageId);
    const name = String(draft.name || '').trim();
    const phone = String(draft.phone || '').trim().replace(/[\s-]/g, '');
    if (!pack || !name || name.length > 60 || !/^\+?[0-9]{8,16}$/.test(phone) ||
        !Number.isInteger(draft.people) || draft.people < 1 || draft.people > pack.people) {
      throw new Error('Periksa nama, WhatsApp, dan jumlah orang sesuai paket.');
    }
    const code = 'SELA-' + [Date.now().toString(36).slice(-5), Math.floor(Math.random() * 46656).toString(36).padStart(3, '0')].join('').toUpperCase();
    const booking = { ...draft, packageId: pack.id, name, phone, code, status: 'pending', expiresAt: Math.min(now + 30 * 60000, startsAt(draft.day, draft.time)) };
    store.bookings.push(booking);
    return booking;
  }
  global.Sela = { packages, sessionMinutes, times, days, status, availability, makeBooking };
})(globalThis);
