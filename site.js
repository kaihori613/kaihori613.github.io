// Tokyo time in the header and footer, refreshed once a minute.
const clocks = document.querySelectorAll('[data-clock]');
const tokyo = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' });
const tokyoHour = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', hour: 'numeric', hourCycle: 'h23' });
const sky = document.querySelector('.site-header .clock');
const tick = () => {
  const hour = Number(tokyoHour.format(new Date()));
  if (sky) sky.className = `clock ${hour >= 6 && hour < 18 ? 'day' : 'night'}`;
  clocks.forEach((c) => { c.textContent = tokyo.format(new Date()); });
  setTimeout(tick, 60000 - (Date.now() % 60000));
};
tick();

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Respect the visitor's reduced-motion setting for autoplaying clips.
if (reduced) document.querySelectorAll('video[autoplay]').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

// "View project" label that follows the mouse over a project image.
const badge = document.querySelector('.badge');
if (badge && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  let x = 0, y = 0, tx = 0, ty = 0, frame = 0;
  const place = () => {
    x += (tx - x) * (reduced ? 1 : 0.25);
    y += (ty - y) * (reduced ? 1 : 0.25);
    badge.style.transform = `translate(${x}px, ${y}px)`;
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(place) : 0;
  };
  const move = (e) => {
    tx = Math.min(e.clientX + 16, innerWidth - badge.offsetWidth - 8);
    ty = e.clientY + 16;
    if (!frame) frame = requestAnimationFrame(place);
  };
  document.querySelectorAll('.work .plate').forEach((p) => {
    p.addEventListener('mouseenter', (e) => { move(e); x = tx; y = ty; badge.classList.add('on'); });
    p.addEventListener('mousemove', move);
    p.addEventListener('mouseleave', () => badge.classList.remove('on'));
  });
}

// Davis marker on the Earth picture: hover, tap or press Enter to show the note.
const pin = document.querySelector('.pin');
if (pin) {
  const button = pin.querySelector('button');
  const set = (open) => { button.setAttribute('aria-expanded', open); pin.classList.toggle('shut', !open && pin.matches(':hover')); };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  pin.addEventListener('mouseleave', () => pin.classList.remove('shut'));
  document.addEventListener('click', (e) => { if (!pin.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}
