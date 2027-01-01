// Notes are written from templates on the device: free, private, and always editable.
const LINES = {
  anniversary: ['Another year, and I would still choose you in {place}.', 'We did not just spend time here. We built something.', 'Look at us, {them}. Still my favourite two people.', 'If I could replay one day on loop, {place} would be in the running.'],
  birthday: ['The world got better the day you arrived, {them}.', 'Make a wish. Mine already came true.', 'This face deserves all the cake.', 'Another year of you is the best present I get.'],
  newyear: ['New calendar, same favourite person.', 'Whatever this year brings, I want to meet it next to you.', 'Last year gave us {place}. I cannot wait for what is next.', 'My resolution: more days that look like this one.'],
  valentine: ['You are the easiest yes of my life.', 'My heart keeps this one on the top shelf.', '{them}, you still make ordinary days blush.', 'Proof that I am hopelessly, happily yours.'],
  boishakh: ['A new Bangla year, coloured red and white and you.', 'Shubho Noboborsho to my favourite festival company.', 'Marigolds are lovely. You are the reason I looked twice.'],
  eid: ['Eid Mubarak to the one in all my prayers for good things.', 'The moon showed up, and so did my favourite smile.', 'Sweet food, sweeter company.'],
  firstmet: ['Neither of us knew what this day would become.', 'This is where my favourite story starts.', 'One hello, and everything rearranged itself.'],
  justbecause: ['No occasion. I just like us.', '{them}, this one made me smile today.', 'Small moment, big feeling.', 'Keeping this forever, no reason needed.'],
};
const SEEN = {
  beach: ['The sea was loud, and I still only heard you.', 'Salt in the air, and my whole world beside me.'],
  night: ['The lights tried their best, but you outshone them.', 'Some of my favourite hours with you are after dark.'],
  food: ['Everything tastes better across the table from you.', 'Half the plate was yours. So is all of my heart.'],
  flowers: ['Flowers everywhere, and I still looked at you.', 'You make even the blossoms seem shy.'],
  rain: ['Let it rain. I have my shelter.', 'Wet clothes, warm heart, you.'],
  sunset: ['The sun went down. My feelings did not.', 'Golden sky, golden company.'],
  nature: ['All this green, and you are still the calmest place I know.', 'Fresh air, slow time, and us.'],
  hills: ['I would climb much higher for a view with you in it.', 'Big mountains, bigger feelings.'],
  city: ['A thousand people on the street, and one I was looking at.', 'The city rushed past. We did not.'],
  home: ['Home is wherever you are sitting.', 'Nothing special planned, which made it perfect.'],
  festival: ['Every celebration is louder in my heart with you there.', 'Colours, noise, and my favourite face.'],
  cake: ['The candles got a wish. I already had mine.', 'Sweet day, sweeter person.'],
  selfie: ['Two faces, one very happy story.', 'Look how close we fit in one frame.'],
  traditional: ['Dressed up and dazzling. I forgot to breathe.', 'You wore tradition, and it wore you beautifully.'],
  travel: ['New places are good. New places with you are better.', 'The journey was long and I would not shorten it.'],
  pet: ['Our little witness to how soft we are.', 'Three hearts in one picture.'],
};
const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

export function writeNote({ kind, them, caption, seed, turn = 0, tags = [] }) {
  // What the on-device AI saw comes first; occasion lines fill in after.
  const seen = tags.flatMap((tag) => SEEN[tag] || []);
  const list = [...seen, ...(LINES[kind] || LINES.justbecause)];
  const start = seen.length ? hash(String(seed)) % seen.length : hash(String(seed)) % list.length;
  const line = list[(start + turn) % list.length];
  const place = caption?.trim() ? `“${caption.trim()}”` : 'this moment';
  const text = line.replaceAll('{place}', place).replaceAll('{them}', them || 'love');
  return text[0].toUpperCase() + text.slice(1);
}
