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
