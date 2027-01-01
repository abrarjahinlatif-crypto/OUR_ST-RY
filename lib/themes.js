// bg: the flat colour of that world. pop: its sticker colour. shards: emblem tones.
const t = (label, headline, bg, deep, pop, shards, particles, move) => ({ label, headline, bg, deep, pop, shards, particles, move, sky: [deep, bg, bg], accent: pop });

export const THEMES = {
  anniversary: t('Anniversary', 'Still us', '#a3123f', '#4a0420', '#ffd166', ['#ffd166', '#ffb3c1', '#fff1e6', '#ff758f', '#ffc43d'], 'petals', 'film'),
  birthday:    t('Birthday', 'Happy birthday', '#4b23d6', '#1e0a6b', '#c6ff4a', ['#c6ff4a', '#ff8fd0', '#ffd166', '#8ef6ff', '#ffffff'], 'balloons', 'toss'),
  newyear:     t('New Year', 'Happy New Year', '#0d1457', '#03051f', '#ffcf48', ['#ffcf48', '#fff3c4', '#ff9f1c', '#7ad7ff', '#ffe08a'], 'fireworks', 'burst'),
  valentine:   t("Valentine's", 'Be mine, again', '#e0115f', '#6e0230', '#ffe3ec', ['#ffe3ec', '#ffb0c9', '#ffffff', '#ff7aa8', '#ffd0df'], 'hearts', 'bloom'),
  firstmet:    t('First met', 'Where it began', '#08686b', '#022c31', '#ffb38a', ['#ffb38a', '#c9fff0', '#ffe8d6', '#5eead4', '#ffd3b6'], 'fireflies', 'film'),
  boishakh:    t('Boishakh', 'Shubho Noboborsho', '#c81d11', '#5c0703', '#ffc300', ['#ffc300', '#fff6e0', '#ff8800', '#ffffff', '#ffdd55'], 'petals', 'toss'),
  eid:         t('Eid', 'Eid Mubarak', '#046a4e', '#012b20', '#ffd98a', ['#ffd98a', '#fff4d2', '#f2b84b', '#b7f5d8', '#ffe9b5'], 'stars', 'bloom'),
  justbecause: t('Just because', 'Just us', '#5b2a9d', '#25104a', '#ff9ec4', ['#ff9ec4', '#e7dbff', '#ffffff', '#b794ff', '#ffc8dd'], 'hearts', 'film'),
};
export const theme = (k) => THEMES[k] || THEMES.justbecause;
