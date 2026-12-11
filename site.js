// Tokyo time in the header and footer, refreshed once a minute.
const clocks = document.querySelectorAll('[data-clock]');
const tokyo = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' });
const tick = () => {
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

// Satellite on the homepage orbit line: flies in once, then follows the mouse along the line.
const sat = document.querySelector('.hero-sat');
if (sat) {
  const top = document.querySelector('.hero-top');
  const orbit = top.querySelector('.hero-orbit path');
  const total = orbit.getTotalLength();
  let at = reduced ? 0.72 : -0.02, goal = 0.72, running = 0;
  const at2d = (t) => {
    const p = orbit.getPointAtLength(Math.min(1, Math.max(0, t)) * total);
    return { x: p.x / 1440 * top.clientWidth, y: p.y / 480 * top.clientHeight };
  };
  const draw = () => {
    const p = at2d(at), a = at2d(at - 0.01), b = at2d(at + 0.01);
    const turn = Math.atan2(b.y - a.y, b.x - a.x);
    sat.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${turn}rad)`;
    sat.style.visibility = 'visible';
  };
  let last = 0;
  const fly = (now) => {
    const dt = last && running ? Math.min(now - last, 250) : 16;
    last = now;
    at += (goal - at) * (1 - Math.exp(-dt / 500));
    draw();
    running = Math.abs(goal - at) > 0.0005 ? requestAnimationFrame(fly) : 0;
  };
  draw();
  addEventListener('resize', draw);
  if (!reduced) {
    running = requestAnimationFrame(fly);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      top.addEventListener('mousemove', (e) => {
        goal = 0.04 + 0.92 * e.clientX / innerWidth;
        if (!running) running = requestAnimationFrame(fly);
      });
    }
  }
}
