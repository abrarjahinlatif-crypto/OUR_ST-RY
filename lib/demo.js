// Preview mode, used until Supabase keys are added. Nothing is saved.
const art = (a, b, extra) => 'data:image/svg+xml;utf8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="900" height="1100" fill="url(#g)"/>${extra}<path d="M0 860Q250 760 470 850T900 800V1100H0Z" fill="#2a1240"/><g fill="#14081f"><circle cx="385" cy="690" r="48"/><path d="M325 880q0-135 60-135t60 135Z"/><circle cx="495" cy="715" r="43"/><path d="M440 880q0-120 55-120t55 120Z"/></g></svg>`);

export function createDemoStore() {
  let n = 100;
  const id = () => String(++n);
  const s = {
    me: { id: 'me', display_name: 'You', remind_days: [3, 0], email_on: true },
    partner: { id: 'tj', display_name: 'Your love', remind_days: [0], email_on: true },
    couple: { name: 'Our story', together_since: '2024-02-14', invite_code: 'PREVIEW', timezone: 'Asia/Dhaka' },
    occasions: [
      { id: 'o1', kind: 'newyear', title: 'New Year', date: '2027-01-01', repeats: true },
      { id: 'o2', kind: 'valentine', title: "Valentine's Day", date: '2027-02-14', repeats: true },
      { id: 'o3', kind: 'boishakh', title: 'Pohela Boishakh', date: '2027-04-14', repeats: true },
    ],
    memories: [
      ['Evening by the water', art('#ff8f70', '#ffd1a1', '<circle cx="450" cy="560" r="170" fill="#fff1c9"/>')],
      ['The night walk', art('#0f1245', '#6d4bb5', '<circle cx="660" cy="240" r="90" fill="#f6ecc8"/><g fill="#fff"><circle cx="160" cy="180" r="5"/><circle cx="330" cy="330" r="4"/><circle cx="520" cy="130" r="6"/><circle cx="790" cy="440" r="4"/></g>')],
      ['A slow Friday', art('#f27aa5', '#ffd9c0', '<g fill="#fff" opacity=".8"><ellipse cx="240" cy="300" rx="130" ry="46"/><ellipse cx="640" cy="440" rx="150" ry="52"/></g>')],
    ].map(([caption, url], i) => ({ id: 'm' + i, author: 'me', media: 'photo', url, caption, note: '', kind: 'justbecause', taken_on: `2026-0${i + 3}-12`, favorite: i === 0 })),
    letters: [{ id: 'l1', author: 'me', title: 'For the first morning of the year', body: 'This is a sample letter.\n\nWrite your own from the Letters tab, and seal it until the day you choose.', kind: 'newyear', reveal_on: null }],
    wishes: [{ id: 'w1', text: 'See the sunrise at Cox’s Bazar', done: false }, { id: 'w2', text: 'Cook one whole dinner together', done: true }],
    songs: {}, sealed: 0,
  };
  const drop = (k, i) => { s[k] = s[k].filter((x) => x.id !== i); };
  return {
    demo: true,
    onAuth: (cb) => { setTimeout(() => cb('me'), 0); return { unsubscribe() {} }; },
    signOut: async () => {},
    load: async () => ({ ...s, partner: { ...s.partner, display_name: s.me.partner_name || s.partner.display_name } }),
    addMemory: async (file, f) => { s.memories = [{ ...f, id: id(), author: 'me', media: file.type.startsWith('video') ? 'video' : 'photo', url: URL.createObjectURL(file) }, ...s.memories]; },
    updateMemory: async (i, p) => { s.memories = s.memories.map((m) => (m.id === i ? { ...m, ...p } : m)); },
    deleteMemory: async (m) => drop('memories', m.id),
    addLetter: async (l) => { s.letters = [{ ...l, id: id(), author: 'me' }, ...s.letters]; },
    deleteLetter: async (i) => drop('letters', i),
    addWish: async (text) => { s.wishes = [...s.wishes, { id: id(), text, done: false }]; },
    toggleWish: async (w) => { s.wishes = s.wishes.map((x) => (x.id === w.id ? { ...x, done: !x.done } : x)); },
    deleteWish: async (i) => drop('wishes', i),
    addOccasion: async (o) => { s.occasions = [...s.occasions, { ...o, id: id() }]; },
    deleteOccasion: async (i) => drop('occasions', i),
    saveProfile: async (p) => { s.me = { ...s.me, ...p }; },
    saveCouple: async (p) => { s.couple = { ...s.couple, ...p }; },
    setSong: async (kind, file) => { s.songs = { ...s.songs, [kind]: URL.createObjectURL(file) }; },
    savePush: async () => {},
    usage: async () => ({ used: 0, quota: 3 * 1024 ** 3 }),
    writeOnline: async () => { throw new Error('Preview mode: connect Supabase first.'); },
    notify: async () => 'Preview mode: nothing was sent.',
  };
}
