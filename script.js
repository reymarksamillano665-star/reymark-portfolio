document.documentElement.classList.add("js-ready");

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
const rooms = Array.from(document.querySelectorAll("main .room"));
const navLinks = Array.from(document.querySelectorAll("#navigation .nav-link"));

function showRoom(roomId, updateHistory = true) {
  const target = rooms.find((room) => room.id === roomId) || rooms.find((room) => room.id === "home");
  if (!target) return;

  rooms.forEach((room) => {
    const isActive = room === target;
    room.classList.toggle("active-room", isActive);
    room.setAttribute("aria-hidden", String(!isActive));
  });

  navLinks.forEach((link) => {
    const isActive = link.dataset.room === target.id;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  navigation.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";

  // Each section behaves like its own page/room.
  const useInstantScroll = window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches;
  window.scrollTo({ top: 0, behavior: useInstantScroll ? "auto" : "smooth" });

  if (updateHistory && window.location.hash !== `#${target.id}`) {
    history.pushState({ room: target.id }, "", `#${target.id}`);
  }
}

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.textContent = isOpen ? "✕" : "☰";
});

// All in-page links (navigation, hero buttons, scroll cue, footer) open the matching room.
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const roomId = link.getAttribute("href").slice(1);
    if (rooms.some((room) => room.id === roomId)) {
      event.preventDefault();
      showRoom(roomId);
    }
  });
});

// Initial room from URL, or Home by default.
const initialRoom = window.location.hash.replace("#", "") || "home";
showRoom(initialRoom, false);

// Browser back/forward buttons switch rooms too.
window.addEventListener("popstate", () => {
  showRoom(window.location.hash.replace("#", "") || "home", false);
});

document.getElementById("year").textContent = new Date().getFullYear();

// Animated role headline.
const typedRole = document.getElementById("typedRole");
const roles = ["Aspiring Developer", "Creative Problem Solver", "Lifelong Learner"];
let roleIndex = 0;
let letterIndex = roles[0].length;
let deleting = false;

function typeRole() {
  if (!typedRole || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const current = roles[roleIndex];
  if (!deleting) {
    letterIndex++;
    typedRole.textContent = current.slice(0, letterIndex);
    if (letterIndex >= current.length) {
      deleting = true;
      setTimeout(typeRole, 1450);
      return;
    }
  } else {
    letterIndex--;
    typedRole.textContent = current.slice(0, letterIndex);
    if (letterIndex <= 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeRole, deleting ? 42 : 85);
}
setTimeout(typeRole, 1800);

// Scroll progress indicator.
const progress = document.getElementById("scrollProgress");
function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (progress) progress.style.width = `${amount}%`;
}
let progressFramePending = false;
window.addEventListener("scroll", () => {
  if (progressFramePending) return;
  progressFramePending = true;
  requestAnimationFrame(() => {
    updateProgress();
    progressFramePending = false;
  });
}, { passive: true });
updateProgress();

// Soft pointer glow on devices with a precise pointer.
const cursorGlow = document.getElementById("cursorGlow");
if (cursorGlow && window.matchMedia("(pointer:fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}
