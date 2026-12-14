import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const html = document.documentElement;
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let stored = null;
try { stored = localStorage.getItem('anandan-motion'); } catch {}
let motion = !systemMotion.matches && stored !== 'off';
let context, sculpture;
let introPlayed = false;

function applyMotion() {
  context?.revert();
  html.dataset.motion = motion ? 'on' : 'off';
  $('.motion-toggle').setAttribute('aria-pressed', String(!motion));
  $('.motion-label').textContent = motion ? 'Motion on' : 'Motion off';
  sculpture?.setMotion(motion);
  if (!motion) return;
  context = gsap.matchMedia();
  context.add({ desktop: '(min-width: 601px)', all: '(min-width: 0px)' }, (ctx) => {
    if (!introPlayed && scrollY < 150) {
      const intro = gsap.timeline({ defaults: { duration: 1.1, ease: 'power3.out' } });
      intro.from('.line > span', { yPercent: 112, stagger: .12 }, 0)
        .from('.hero-meta, .hero-bottom, .sculpture-control', { opacity: 0, y: 12, stagger: .08, duration: .75 }, .35)
        .from('.sculpture', { opacity: 0, scale: .94, duration: 1.4 }, .15)
        .from('.hero-name', { opacity: 0, y: 20, duration: .8 }, .65);
      introPlayed = true;
    }
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true } });
    gsap.to('.hero-name', { xPercent: -3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .8 } });
    if (ctx.conditions.desktop) {
      gsap.to('.hero-type', { y: 60, opacity: .25, ease: 'none', scrollTrigger: { trigger: '.hero-stage', start: 'top top', end: 'bottom top', scrub: .5 } });
      gsap.fromTo('.intro-statement > span', { color: '#4c5564' }, { color: '#e4e9f2', ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top 65%', end: 'bottom 65%', scrub: true } });
    }
    $$('.work-project').forEach((project) => {
      const art = project.querySelector('.matrix-screen, .network-art, .task-interface');
      if (!art) return;
      gsap.fromTo(art, { y: 24 }, { y: -24, ease: 'none', scrollTrigger: { trigger: project.querySelector('.project-stage'), start: 'top bottom', end: 'bottom top', scrub: .7 } });
    });
    gsap.fromTo('.outside-photo > img', { yPercent: -15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.outside', start: 'top bottom', end: 'bottom top', scrub: .8 } });
    gsap.to('.contact-asterisk', { rotation: 100, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
  });
  ScrollTrigger.refresh();
}
$('.motion-toggle').addEventListener('click', () => { motion = !motion; stored = motion ? 'on' : 'off'; try { localStorage.setItem('anandan-motion', stored); } catch {} applyMotion(); });
systemMotion.addEventListener('change', event => { if (event.matches || stored === null) { motion = !event.matches; applyMotion(); } });

// Load the WebGL experience separately so text and navigation render immediately.
import('./sculpture.js').then(({ createSculpture }) => {
  sculpture = createSculpture($('#sculpture')); sculpture.setMotion(motion);
}).catch(() => { /* The CSS sculpture remains visible without WebGL. */ });
$('.sculpture-control').addEventListener('click', () => sculpture?.rotate());

const menuButton = $('.menu-button');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open menu'); $('.mobile-menu').classList.remove('is-open'); $('.mobile-menu').inert = true; }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  $('.mobile-menu').classList.toggle('is-open', open); $('.mobile-menu').inert = !open;
});
$$('.mobile-menu a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
matchMedia('(min-width: 601px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

const projectData = {
  matrixbreach: {
    title: 'Matrixbreach', kind: 'Products & platforms', url: 'https://matrixbreach.com/',
    summary: 'My work with Matrixbreach is a big part of how I turn curiosity into useful digital products. A collection of apps, tools, and ideas built to solve everyday problems.',
    details: [['The ecosystem', 'From documents and shared expenses to desktop software, everyday utilities, and games. The product family includes PDFMocha, MochaSplit, MacDiskStudio, ToolTopia, and Sudokuzy.'], ['Explore it for yourself', 'Visit the Matrixbreach product collection for live websites, application links, and the current status of individual projects. The interface shown above is PDFMocha’s actual workspace.']]
  },
  vrixaa: {
    title: 'Vrixaa Connect', kind: 'People & possibilities', url: 'https://vrixaa-connect.com/',
    summary: 'A project I’ve worked on that brings people, communities, and opportunities together. A platform built around making connections more useful.',
    details: [['The platform', 'Vrixaa Connect is a VrixaaLabs product for inter- and intra-organisation connectivity. It brings verified identity, communication, and community experiences into a shared space.'], ['The idea', 'Give individuals and organisations a place to connect, collaborate, and discover opportunities. Explore the official product website for the current experience.']]
  },
  tasktopia: {
    title: 'TaskTopia', kind: 'Personal app design', url: 'https://anandanmukh.in/tasktopia/',
    summary: 'An early personal project in my application development journey. A way to take an idea out of my head and give it a tangible interface.',
    details: [['Learning by building', 'TaskTopia is part of my original portfolio and reflects my interest in Flutter and application design. It sits alongside my experiments in Python and machine learning.'], ['From the original portfolio', 'The visual shown here is the original TaskTopia interface design, carried across from my previous website.']]
  }
};
const dialog = $('.project-dialog');
$$('[data-project]').forEach(button => button.addEventListener('click', () => {
  const data = projectData[button.dataset.project];
  $('#dialog-title').textContent = data.title; $('#dialog-kind').textContent = data.kind;
  $('.dialog-summary').textContent = data.summary; $('.dialog-visit').href = data.url;
  const details = $('.dialog-details'); details.replaceChildren();
  data.details.forEach(([title, text]) => { const item = document.createElement('section'); const h = document.createElement('h3'); const p = document.createElement('p'); h.textContent = title; p.textContent = text; item.append(h,p); details.append(item); });
  const source = $(`.project-stage[data-project="${button.dataset.project}"]`);
  const art = document.createElement('div'); art.className = source.className;
  [...source.children].filter(child => !child.classList.contains('project-visit')).forEach(child => art.append(child.cloneNode(true)));
  [art,...art.querySelectorAll('[style]')].forEach(element=>element.removeAttribute('style'));
  $('.dialog-art').replaceChildren(art);
  dialog.showModal(); dialog.scrollTop = 0;
  if (motion) gsap.fromTo(dialog,{opacity:0,y:15},{opacity:1,y:0,duration:.25,ease:'power2.out',clearProps:'opacity,transform'});
}));
$('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{const r=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();});
$('.copy-email').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('anandanmukh@gmail.com');$('.copy-status').textContent='Email copied.';}catch{$('.copy-status').textContent='Select and copy: anandanmukh@gmail.com';}});
$('#year').textContent = new Date().getFullYear();
applyMotion();
document.fonts.ready.then(()=>ScrollTrigger.refresh());
$$('img').forEach(image=>{if(!image.complete)image.addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});});
window.addEventListener('pagehide',()=>{context?.revert();sculpture?.dispose();});
