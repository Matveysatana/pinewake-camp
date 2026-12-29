const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = $('.toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  $('header nav').classList.toggle('open', open);
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('header nav').classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
for (const dialog of $$('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    if (
      e.target === dialog &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      dialog.close();
  });
}
function download(name, content) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'text/plain;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name + '.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

const views = [
  ['forest', 'Tent and campfire on a sunny hillside'],
  ['lake', 'Canoe on a quiet lake in the early morning'],
  ['cabin', 'Cedar cabin in the pines at dusk'],
];
let frame = 0;
$$('.gallery button').forEach(
  (btn, i) =>
    (btn.onclick = () => {
      frame = (frame + (i ? 1 : -1) + views.length) % views.length;
      const image = $('.backdrop img');
      const [src, alt] = views[frame];
      image.src = './assets/' + src + '.webp';
      image.alt = alt;
      $('.gallery small').textContent = '0' + (frame + 1) + ' / 03';
      if (!reduced.matches)
        image.animate(
          [
            { opacity: 0.35, transform: 'scale(1.04)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 720, easing: 'ease-out' },
        );
    }),
);
const stays = [
  {
    id: 'field',
    name: 'Meadow pitch',
    beds: 6,
    night: 38,
    desc: 'Open grass, a level pitch and a long view of the ridge. Bring your own tent.',
  },
  {
    id: 'forest',
    name: 'Canvas hideaway',
    beds: 2,
    night: 115,
    desc: 'A made-up queen bed, a lantern and two chairs facing the last of the evening light.',
  },
  {
    id: 'cabin',
    name: 'Cedar A-frame',
    beds: 4,
    night: 185,
    desc: 'A loft for two, a bunk room, a kitchenette and a hot shower of your own.',
  },
];
$('.stays').innerHTML = stays
  .map(
    (s) => `<article>
<img src="./assets/${s.id}.webp" alt="${s.name}" loading="lazy">
<div><span>Up to ${s.beds} guests</span><strong>$${s.night} / night</strong></div>
<h3>${s.name}</h3><p>${s.desc}</p>
<button class="choose" aria-label="Plan a stay at the ${s.name}">Plan this stay <svg class="icon diagonal" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></button>
</article>`,
  )
  .join('');
const form = $('#plan');
const { arrival, departure, guests } = form.elements;
const stay = $('#place'),
  dialog = $('dialog');
const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
const day = new Date();
arrival.min = dateString(day);
day.setDate(day.getDate() + 1);
arrival.value = dateString(day);
function ensureDates() {
  if (!arrival.value) return;
  const next = new Date(arrival.value + 'T12:00:00');
  next.setDate(next.getDate() + 1);
  departure.min = dateString(next);
  if (departure.value <= arrival.value) {
    next.setDate(next.getDate() + 1);
    departure.value = dateString(next);
  }
}
ensureDates();
arrival.onchange = ensureDates;
function formatted(date) {
  return new Date(date.value + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
function update() {
  const selected = stays.find((s) => s.id === stay.value);
  const nights = Math.round(
    (departure.valueAsNumber - arrival.valueAsNumber) / 86400000,
  );
  const cost = selected.night * nights;
  const when =
    formatted(arrival) +
    ' – ' +
    formatted(departure) +
    ' · ' +
    guests.selectedOptions[0].text;
  const estimate =
    '$' +
    selected.night +
    ' × ' +
    nights +
    ' night' +
    (nights === 1 ? '' : 's');
  $('#when').textContent = when;
  $('#preview').src = './assets/' + selected.id + '.webp';
  $('#preview').alt = selected.name;
  $('#amenities').textContent = selected.desc;
  $('.amount').innerHTML = estimate + ' <strong>$' + cost + '</strong>';
  $('#save').onclick = () =>
    download(
      'pinewake-stay',
      [
        'PINEWAKE / ' + selected.name,
        when,
        selected.desc,
        estimate + ' = $' + cost,
        'Arrive 3–7 pm · Leave by 11 am',
        'Bring layers, towels, a flashlight and food.',
        'Illustrative plan only. No booking was made.',
      ].join('\n'),
    );
}
function openPlan(s) {
  if (s && +guests.value > s.beds) {
    guests.setCustomValidity(
      'The ' +
        s.name +
        ' fits up to ' +
        s.beds +
        ' guests. Select a smaller group or choose another stay.',
    );
    guests.scrollIntoView({ block: 'center', behavior: 'instant' });
    guests.reportValidity();
    guests.setCustomValidity('');
    return;
  }
  if (!form.reportValidity()) return;
  const options = stays.filter((item) => item.beds >= +guests.value);
  stay.replaceChildren(
    ...options.map(
      (item) => new Option(item.name + ' · $' + item.night + '/night', item.id),
    ),
  );
  if (s) stay.value = s.id;
  update();
  dialog.showModal();
}
form.onsubmit = (e) => {
  e.preventDefault();
  openPlan();
};
stay.onchange = update;
$$('.choose').forEach((btn, j) => (btn.onclick = () => openPlan(stays[j])));
$('.change').onclick = () => {
  dialog.close();
  arrival.focus({ preventScroll: true });
};
