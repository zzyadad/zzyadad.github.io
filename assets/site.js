"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector("#nav-links");
const navigationItems = [...document.querySelectorAll(".nav-links a")];

function closeMenu() {
  navLinks.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  navLinks.classList.toggle("is-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navigationItems.forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});
document.addEventListener("click", event => {
  if (!event.target.closest(".navigation")) closeMenu();
});

// Update the active link from the section nearest the top of the viewport.
const sections = navigationItems.map(link => document.querySelector(link.getAttribute("href")));
let scrollScheduled = false;
function updateActiveSection() {
  const active = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3 ? sections.at(-1) : sections
    .filter(section => section.getBoundingClientRect().top <= 150)
    .sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top)[0] || sections[0];
  navigationItems.forEach(link => {
    if (link.getAttribute("href") === `#${active.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  scrollScheduled = false;
}
window.addEventListener("scroll", () => {
  if (!scrollScheduled) {
    scrollScheduled = true;
    window.requestAnimationFrame(updateActiveSection);
  }
}, { passive: true });
updateActiveSection();

const dialog = document.querySelector("#figure-dialog");
const dialogImage = document.querySelector("#dialog-image");
const dialogTitle = document.querySelector("#figure-dialog-title");
const originalImageLink = document.querySelector("#original-image-link");
let previousFocus = null;

document.querySelectorAll("[data-lightbox]").forEach(link => {
  link.addEventListener("click", event => {
    // The original link remains usable in browsers without native dialog support.
    if (typeof dialog.showModal !== "function") return;
    event.preventDefault();
    previousFocus = link;
    dialogImage.src = link.getAttribute("href");
    dialogTitle.textContent = link.dataset.title;
    const publication = link.closest(".publication");
    dialogImage.alt = publication.querySelector(".publication-figure img").alt;
    originalImageLink.href = link.getAttribute("href");
    dialog.showModal();
    document.body.classList.add("dialog-open");
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("dialog-open");
  if (previousFocus) previousFocus.focus({ preventScroll: true });
});

document.querySelector("#copyright-year").textContent = String(new Date().getFullYear());


const mode=document.querySelector('.theme')
function dark(on) {
  document.documentElement.classList.toggle('dark',on)
  mode.setAttribute('aria-pressed', String(on))
}
try { dark(localStorage.getItem('theme')==='dark') } catch {}
mode.onclick=()=>{
  const on=!document.documentElement.classList.contains('dark')
  dark(on)
  try {localStorage.setItem('theme',on?'dark':'light')}catch{}
}
const more=document.querySelector('.more')
const list=document.querySelector('#updates')
more.onclick=()=>{
  const open=list.classList.toggle('expanded')
  more.firstChild.data=open?'Show less':'View all news'
  more.setAttribute('aria-expanded',String(open))
  if(!open)list.scrollTop=0
}


;(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const canvases = [...document.querySelectorAll('.drawing,.outer-art canvas')]
const hero = document.querySelector('.hero')
let visible=true,clock=0,previous=0,frame=0,night=false
const {cos,sin}=Math
function classic(c,w,h,t,side){
  c.save()
  if(side){c.translate(0,h);c.rotate(-Math.PI/2);[w,h]=[h,w]}
  const tones=night?['65,105,229','131,86,255','0,204,212','64,148,255']:['116,144,255','161,119,255','44,210,205','46,142,245']
  for(let k=0;k<4;k++){
    const p=t*.28+k*1.63
    const b=h*(.64+.22*sin(p)),v=w*(.62+.10*cos(p*.8))
    const g=c.createLinearGradient(v-w*.27,b-h*.55,v+w*.25,b+h*.34)
    g.addColorStop(0,'rgba('+tones[k]+',0)')
    g.addColorStop(.54,'rgba('+tones[k]+',.36)')
    g.addColorStop(.96,'rgba('+tones[k]+',0)')
    c.beginPath()
    c.moveTo(-w*.1,h*(.54+.39*cos(p)))
    c.bezierCurveTo(.30*w,h*(1.4+.35*sin(p)),v,b,h*.1+w*1.05,h*(-.5+.64*cos(p)))
    c.lineTo(w*1.15,h*1.5);c.lineTo(-w*.1,h*1.5);c.closePath()
    c.fillStyle=g;c.fill()
  }
  c.restore()
}
function paint(){
  night=document.documentElement.classList.contains('dark')
  canvases.forEach((canvas,i)=>{
    const side=canvas.classList.contains('drawing')?0:i+1
    if(!side&&!visible)return
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const scale=1
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    const c=canvas.getContext('2d')
    c.setTransform(scale,0,0,scale,0,0)
    c.clearRect(0,0,w,h)
    classic(c,w,h,clock,side)
  })
}
function tick(time){
  if(time-previous>=40){
    if(previous)clock+=Math.min(.1,(time-previous)*.001)
    previous=time
    paint()
  }
  frame=requestAnimationFrame(tick)
}
function refresh(){
  cancelAnimationFrame(frame)
  previous=0
  const animate=!document.hidden&&!reduce.matches
  if (!document.hidden) {
    paint()
    if (animate) frame=requestAnimationFrame(tick)
  }
}
refresh()
reduce.addEventListener('change',refresh)
document.addEventListener('visibilitychange',refresh)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(hero)
new ResizeObserver(refresh).observe(hero)
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
})()
