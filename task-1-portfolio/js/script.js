// ---------- Theme toggle (initial theme is set in <head>) ----------
const root = document.documentElement;
const themeBtn = document.getElementById('theme-btn');

function updateThemeBtn() {
  const dark = root.getAttribute('data-theme') === 'dark';
  themeBtn.textContent = dark ? 'Light' : 'Dark';
  themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}
updateThemeBtn();

themeBtn.addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
  updateThemeBtn();
});

// ---------- Mobile menu ----------
const nav = document.getElementById('nav-links');
const menuBtn = document.getElementById('menu-btn');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// ---------- Projects: edit this array to add or change projects ----------
const GH = 'https://github.com/yoniaz4';
const projects = [
  { title:'Personal Portfolio Website',
    desc:'Responsive five-page site with reusable components, a mobile menu, and dark and light mode that follows the visitor\'s device and remembers their choice.',
    tech:'React, React Router, Vite, CSS. Contact form through Formspree. Deployed on Vercel.',
    live:'https://portfolio-flame-sigma-74dtxgn01g.vercel.app', code:GH },
  { title:'Hotel Management System',
    desc:'A system for managing hotel rooms, bookings and guests.',
    tech:'Web application (see repository for the stack).', live:'', code:GH },
  { title:'Cloud Storage Clone',
    desc:'A web application for storing and accessing files online, inspired by popular cloud storage services.',
    tech:'Web application (see repository for the stack).', live:'', code:GH },
  { title:'Visit Ethiopia Website',
    desc:'A tourism website that introduces Ethiopia to visitors.',
    tech:'HTML, CSS, JavaScript.', live:'', code:GH },
  { title:'Gym Website',
    desc:'A website built for a fitness business.', tech:'Freelance client project.', live:'', code:GH },
  { title:'Love Proposal App',
    desc:'An interactive web app for asking a special question in a memorable way.', tech:'JavaScript, CSS.', live:'', code:GH }
];

const grid = document.getElementById('project-grid');
grid.innerHTML = projects.map((p, i) =>
  `<button class="project" data-index="${i}"><h3>${p.title}</h3><p>${p.desc}</p></button>`
).join('');

// ---------- Modal ----------
const modal = document.getElementById('modal');
const liveLink = document.getElementById('modal-live');
let lastFocus = null;

function openModal(i) {
  const p = projects[i];
  lastFocus = document.activeElement;
  document.getElementById('modal-title').textContent = p.title;
  document.getElementById('modal-desc').textContent = p.desc;
  document.getElementById('modal-tech').textContent = p.tech;
  liveLink.hidden = !p.live;
  if (p.live) liveLink.href = p.live;
  document.getElementById('modal-code').href = p.code;
  modal.hidden = false;
  document.getElementById('modal-close').focus();
}
function closeModal() {
  modal.hidden = true;
  if (lastFocus) lastFocus.focus();
}
grid.addEventListener('click', e => {
  const card = e.target.closest('.project');
  if (card) openModal(card.dataset.index);
});
document.getElementById('modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
