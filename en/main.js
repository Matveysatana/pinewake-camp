import { enableRequest, goToRequest } from './request.js';
import { calendar, formatDate } from './dates.js';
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

function reveal(selector) {
  if (reduced.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          entry.target.animate(
            [
              { opacity: 0, transform: 'translate3d(0,24px,0)' },
              { opacity: 1, transform: 'translate3d(0,0,0)' },
            ],
            { duration: 660, easing: 'cubic-bezier(.18,.7,.22,1)' },
          );
        }
    },
    { threshold: 0.08 },
  );
  $$(selector).forEach((el) => observer.observe(el));
}
function number(value, forms) {
  const form = new Intl.PluralRules('en-US').select(value);
  return value + ' ' + forms[form === 'one' ? 0 : form === 'few' ? 1 : 2];
}

const views = [
  ['forest', 'Canvas tent and fire pit in a sunny clearing'],
  ['lake', 'Canoe on a quiet lake in the early morning'],
  ['cabin', 'Cabin among the pines at dusk'],
];
let frame = 0;
function changeImage(el, id, alt) {
  el.src = '../assets/' + id + '.webp';
  el.alt = alt;
  if (!reduced.matches)
    el.animate(
      [
        { opacity: 0.45, scale: 1.035 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 600, easing: 'ease-out' },
    );
}
$$('.gallery button').forEach(
  (btn, j) =>
    (btn.onclick = () => {
      frame = (frame + (j ? 1 : -1) + views.length) % views.length;
      changeImage($('.backdrop img'), ...views[frame]);
      $('.gallery small').textContent = '0' + (frame + 1) + ' / 03';
    }),
);
const stays = [
  {
    id: 'field',
    name: 'Bring your own tent',
    beds: 6,
    night: 38,
    desc: 'A level site among meadow grasses. The morning sun reaches this spot first.',
    gear: ['Tent and pegs', 'Sleeping bag and mat', 'Camping cookware'],
  },
  {
    id: 'forest',
    name: 'Lakeside canvas tent',
    beds: 2,
    night: 115,
    desc: 'A large made-up bed, warm lantern light and two chairs overlooking the sunset.',
    gear: ['Warm socks', 'Tea mugs'],
  },
  {
    id: 'cabin',
    name: 'Cabin in the pines',
    beds: 4,
    night: 185,
    desc: 'A bedroom under the roof, bunk bed, private kitchen and hot shower.',
    gear: ['Slippers'],
  },
];
const money = (n) => '$' + n.toLocaleString('en-US');
const nights = (n) => number(n, ['night', 'nights', 'nights']);
$('.stays').innerHTML = stays
  .map(
    (s) => `<article>
<img src="../assets/${s.id}.webp" alt="${s.name}" loading="lazy">
<div><span>Up to ${s.beds} guests</span><strong>${money(s.night)} / night</strong></div>
<h3>${s.name}</h3><p>${s.desc}</p>
<button class="choose" aria-label="Choose “${s.name}”">Choose <svg class="icon diagonal" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg></button>
</article>`,
  )
  .join('');
const rows = [
  ['Accommodation', 'Tent site', 'Canvas tent', 'Cabin'],
  ['Guests', 'up to 6', 'up to 2', 'up to 4'],
  ['Bedding', 'Bring your own', 'Included', 'Included'],
  ['Kitchen', 'Fire pit', 'Fire pit', 'Private'],
  ['Shower', 'Shared', 'Shared', 'Private'],
  ['Dogs allowed', 'Yes', 'No', 'No'],
  ['Nightly price', ...stays.map((s) => money(s.night))],
];
$('.matrix').innerHTML =
  '<table>' +
  rows
    .map(
      (row, j) =>
        '<tr>' +
        row
          .map((cell, k) =>
            !k || !j ? '<th>' + cell + '</th>' : '<td>' + cell + '</td>',
          )
          .join('') +
        '</tr>',
    )
    .join('') +
  '</table>';
const places = [
  [
    'Tent site',
    22,
    31,
    'field',
    'Tent pitches sit at the edge of the meadow. The shared shower is a couple of minutes away along the boardwalk.',
  ],
  [
    'Cabin',
    45,
    19,
    'cabin',
    'The path from the entrance leads uphill into a quieter part of camp. Each cabin has its own porch.',
  ],
  [
    'Canvas tent',
    57,
    42,
    'forest',
    'Tents are tucked behind trees on the shore, closest to a morning swim.',
  ],
  [
    'Dock',
    72,
    52,
    'lake',
    'Pick up canoes and paddles here, or watch the sun set behind the hills.',
  ],
  [
    'Sauna',
    49,
    76,
    'sauna',
    'A secluded sauna by the water with towels and a terrace to cool off with a cup of tea.',
  ],
];
places.forEach(([name, x, y], j) => {
  $('.pins').insertAdjacentHTML(
    'beforeend',
    `<button aria-label="${name}" style="left:${x}%;top:${y}%">${j + 1}</button>`,
  );
  $('.places').insertAdjacentHTML(
    'beforeend',
    `<button>${j + 1}. ${name}</button>`,
  );
});
function spot(j) {
  const [name, , , id, desc] = places[j];
  for (const sel of ['.pins button', '.places button'])
    $$(sel).forEach((el, i) => el.setAttribute('aria-pressed', i === j));
  changeImage($('.place img'), id, name);
  $('.place h3').textContent = name;
  $('.place p').textContent = desc;
}
for (const sel of ['.pins button', '.places button'])
  $$(sel).forEach((el, i) => (el.onclick = () => spot(i)));
spot(0);
const form = $('#plan'),
  { arrival, departure, guests } = form.elements;
const dialog = $('dialog'),
  selector = $('#place'),
  pack = $('.pack-stay');
let selected = stays[1];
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
const length = () =>
  Math.max(
    1,
    Math.round((departure.valueAsNumber - arrival.valueAsNumber) / 86400000) ||
      1,
  );
const people = () => guests.selectedOptions[0].text;
const fmt = (field) =>
  new Date(field.value + 'T12:00:00').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const activities = [
  [
    'hike',
    'Meadow trail',
    'Walk to the viewpoint and back. Allow two hours for the hike.',
    'Included',
    () => 0,
  ],
  [
    'breakfast',
    'Breakfast on the porch',
    'Eggs, oven-baked bread, berries and coffee. Order for all guests each morning.',
    '$14 per guest per morning',
    () => 14 * +guests.value * length(),
  ],
  [
    'lake',
    'An hour on the water',
    'Two-person canoes with paddles and life jackets. We will select the right number of boats for one outing.',
    '$24 per canoe',
    () => 24 * Math.ceil(guests.value / 2),
  ],
  [
    'sauna',
    'Lakeside sauna',
    'A 90-minute private sauna for your group. Towels and herbal tea are provided.',
    '$65 per session',
    () => 65,
  ],
];
const extras = new Set();
$('.options').innerHTML = activities
  .map(
    ([id, title, desc, unit], j) =>
      `<div><button aria-pressed="false" class="experience">${title}</button><div class="exp-info"><p>${desc}</p><strong>${unit}</strong>${j ? '<button class="include" data-extra="' + j + '"></button>' : ''}</div></div>`,
  )
  .join('');
$('#extras').innerHTML = activities
  .slice(1)
  .map(
    ([, title], j) =>
      `<label><input data-extra="${j + 1}" type="checkbox">${title}<span></span></label>`,
  )
  .join('');
function describe(j) {
  $$('.experience').forEach((el, i) => {
    el.setAttribute('aria-pressed', i === j);
    el.nextElementSibling.hidden = j !== i;
  });
  changeImage($('.experiences img'), ...activities[j].slice(0, 2));
}
$$('.experience').forEach((b, j) => (b.onclick = () => describe(j)));
describe(0);
const cost = () => [...extras].reduce((sum, j) => sum + activities[j][4](), 0);
function budget() {
  syncRequest();
  const nightsCount = length();
  const base = selected.night * nightsCount;
  $$('.include').forEach((b) => {
    const enabled = extras.has(+b.dataset.extra);
    b.textContent = enabled ? 'Remove from plan −' : 'Add to plan +';
    b.setAttribute('aria-pressed', enabled);
  });
  $$('#extras input').forEach((el) => {
    const j = +el.dataset.extra;
    el.checked = extras.has(j);
    el.nextElementSibling.textContent = money(activities[j][4]());
  });
  $('.activity-end p').textContent =
    people() +
    ' · ' +
    nights(nightsCount) +
    ' · Extras ' +
    money(cost());
  $('#when').textContent =
    fmt(arrival) + ' — ' + fmt(departure) + ' · ' + people();
  $('.amount').innerHTML =
    '<div>' +
    nights(nightsCount) +
    ' × ' +
    money(selected.night) +
    '<br>Extras ' +
    money(cost()) +
    '</div><strong>' +
    money(base + cost()) +
    '</strong>';
}
$$('[data-extra]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const j = +btn.dataset.extra;
      extras.has(j) ? extras.delete(j) : extras.add(j);
      budget();
    }),
);
const common = [
  'Jacket and sweater',
  'Flashlight',
  'Comfortable shoes',
  'Towel',
  'Water bottle',
];
const packed = new Set();
const list = () => [...common, ...selected.gear];
function progress() {
  const n = list().filter((s) => packed.has(s)).length;
  $('.packed').textContent = 'Packed ' + n + ' of ' + list().length;
}
function chooseStay(s) {
  selected = s;
  pack.value = s.id;
  $('.things').innerHTML = list()
    .map(
      (item) =>
        `<label><input type="checkbox" ${packed.has(item) ? 'checked' : ''}><span>${item}</span></label>`,
    )
    .join('');
  $$('.things input').forEach(
    (el, j) =>
      (el.onchange = () => {
        const item = list()[j];
        el.checked ? packed.add(item) : packed.delete(item);
        progress();
      }),
  );
  progress();
  $('#preview').src = '../assets/' + selected.id + '.webp';
  $('#preview').alt = selected.name;
  $('#amenities').textContent = selected.desc;
  budget();
}
pack.replaceChildren(...stays.map((s) => new Option(s.name, s.id)));
pack.onchange = () => chooseStay(stays[pack.selectedIndex]);
arrival.onchange = () => {
  ensureDates();
  budget();
};
departure.onchange = budget;
guests.onchange = () => {
  if (selected.beds < +guests.value)
    chooseStay(stays.find((s) => s.beds >= +guests.value));
  else budget();
};
function openPlan(s) {
  if (!form.reportValidity()) return;
  const available = stays.filter((item) => item.beds >= +guests.value);
  if (s && !available.includes(s)) {
    guests.scrollIntoView({ block: 'center', behavior: 'instant' });
    guests.setCustomValidity(
      'Capacity is up to ' +
        s.beds +
        ' guests. Change your guest count or choose another stay.',
    );
    guests.reportValidity();
    guests.setCustomValidity('');
    return;
  }
  selector.replaceChildren(
    ...available.map(
      (a) => new Option(a.name + ' · ' + money(a.night) + ' / night', a.id),
    ),
  );
  chooseStay(s || (available.includes(selected) ? selected : available[0]));
  selector.value = selected.id;
  dialog.showModal();
  dialog.scrollTop = 0;
}
form.onsubmit = (e) => {
  e.preventDefault();
  openPlan();
};
selector.onchange = () =>
  chooseStay(stays.find((s) => s.id === selector.value));
$$('.stays .choose').forEach(
  (btn, j) => (btn.onclick = () => openPlan(stays[j])),
);
$$('[data-open]').forEach((btn) => (btn.onclick = () => openPlan()));
$('.change').onclick = () => {
  dialog.close();
  arrival.focus({ preventScroll: true });
};
$('#save').onclick = () =>
  download(
    'Pinewake Camp — trip plan',
    [
      'PINEWAKE CAMP · ' + selected.name,
      $('#when').textContent,
      'Check-in 15:00–19:00, check-out by 11:00',
      selected.desc,
      'Accommodation — ' + money(selected.night * length()),
      'Meadow trail included',
      ...[...extras].map(
        (j) => activities[j][1] + ' — ' + money(activities[j][4]()),
      ),
      'Total ' + money(selected.night * length() + cost()),
      'Still to pack',
      list()
        .filter((item) => !packed.has(item))
        .join(', ') || 'All packed!',
      'Preliminary estimate; no booking has been made.',
    ].join('\n'),
  );
const party = $('#party'),
  lodging = $('#stay-type');
party.innerHTML = guests.innerHTML;
const when = $$('.period strong');
const calendarView = calendar($('.dates'), {
  min: arrival.min,
  range: true,
  onSelect(start, end) {
    arrival.value = start;
    ensureDates();
    departure.value = end;
    budget();
  },
});
$('.trip-extras').innerHTML = activities
  .slice(1)
  .map(
    ([, name], i) =>
      '<label><input type="checkbox" value="' +
      (i + 1) +
      '">' +
      name +
      '<span></span></label>',
  )
  .join('');
const options = $$('.trip-extras input');
options.forEach(
  (el) =>
    (el.onchange = () => {
      el.checked ? extras.add(+el.value) : extras.delete(+el.value);
      budget();
    }),
);
function syncRequest() {
  const start = arrival.value,
    end = departure.value;
  const ready =
    arrival.validity.valid && departure.validity.valid && start < end;
  $('#trip-error').textContent = '';
  when[0].textContent = formatDate(start);
  when[1].textContent = formatDate(end);
  $('.date-note').textContent = ready
    ? 'Select a new check-in date to change your dates.'
    : start
      ? 'Now choose your check-out date.'
      : 'Choose your check-in date.';
  party.value = guests.value;
  lodging.replaceChildren(
    ...stays.map((s) => {
      const fits = s.beds >= Number(guests.value);
      const option = new Option(
        s.name + (fits ? '' : ' · up to ' + s.beds + ' guests'),
        s.id,
      );
      option.disabled = !fits;
      return option;
    }),
  );
  if (selected.beds < +guests.value) lodging.selectedIndex = -1;
  else lodging.value = selected.id;
  options.forEach((el) => {
    el.checked = extras.has(+el.value);
    el.nextElementSibling.textContent = ready
      ? money(activities[+el.value][4]())
      : '—';
  });
  $('.payline span').textContent = ready
    ? nights(length()) + ' · ' + money(selected.night) + ' per night'
    : 'Select dates';
  $('.payline strong').textContent = ready
    ? money(selected.night * length() + cost())
    : '—';
}
function syncDates() {
  calendarView.sync(arrival.value, departure.value);
}
arrival.addEventListener('change', syncDates);
departure.addEventListener('change', syncDates);
party.onchange = () => {
  guests.value = party.value;
  guests.onchange();
};
lodging.onchange = () => chooseStay(stays.find((s) => s.id === lodging.value));
$('#checkout').onclick = () => {
  syncDates();
  goToRequest(dialog);
};
enableRequest({
  validate() {
    const problem = $('#trip-error');
    if (
      !arrival.validity.valid ||
      !departure.validity.valid ||
      arrival.value >= departure.value
    ) {
      problem.textContent = 'Choose a check-in date and a later check-out date.';
      $('.dates .days button:not(:disabled)').focus();
      return false;
    }
    if (!lodging.value || selected.beds < +party.value) {
      problem.textContent = 'Choose accommodation that fits your guest count.';
      lodging.focus();
      return false;
    }
    return true;
  },
  summary: () =>
    selected.name +
    ' · ' +
    people() +
    '\n' +
    fmt(arrival) +
    ' — ' +
    fmt(departure) +
    '\n' +
    nights(length()) +
    ' · ' +
    money(selected.night * length() + cost()),
});
syncDates();
chooseStay(selected);
reveal(
  '.opener,.welcome>div,.stays article,.trail,.journal,.activities h2,.checklist,.guide h2,.trip-title h2,.trip-sheet',
);
