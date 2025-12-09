// ===== Footer year =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();


// ===== Theme toggle (dark/light) =====
const root = document.documentElement;
const toggleBtn = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function setTheme(theme){
  root.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);

  if(themeIcon) themeIcon.textContent = theme === "dark" ? "🌙" : "☀️";
  if(themeLabel) themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
}

const savedTheme = localStorage.getItem("theme") || "dark";
setTheme(savedTheme);

toggleBtn?.addEventListener("click", () => {
  const current = root.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});


// ===== Mobile nav toggle =====
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger?.addEventListener("click", (e) => {
  e.stopPropagation();
  navLinks?.classList.toggle("open");
});

// close after clicking a link
navLinks?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});

// NEW: close if user taps outside menu
document.addEventListener("click", (e) => {
  if(!navLinks?.classList.contains("open")) return;
  const clickedInside = navLinks.contains(e.target) || hamburger?.contains(e.target);
  if(!clickedInside) navLinks.classList.remove("open");
});


// ===== Booking Stepper Logic =====
const stepPanels = [
  document.getElementById("step-1"),
  document.getElementById("step-2"),
  document.getElementById("step-3"),
];

const stepDots = Array.from(document.querySelectorAll(".stepper .step"));

const toStep2 = document.getElementById("to-step-2");
const toStep3 = document.getElementById("to-step-3");
const backTo1 = document.getElementById("back-to-1");
const backTo2 = document.getElementById("back-to-2");
const confirmBtn = document.getElementById("confirm-booking");

const summaryBox = document.getElementById("summary");
const liveSummaryBox = document.getElementById("live-summary");
const successMsg = document.getElementById("success-msg");

const service = document.getElementById("service");
const date = document.getElementById("date");
const time = document.getElementById("time");
const guests = document.getElementById("guests");
const preference = document.getElementById("preference");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const requestsInput = document.getElementById("requests");

function showStep(n){
  stepPanels.forEach((panel, i) => {
    panel?.classList.toggle("active", i === n - 1);
  });

  stepDots.forEach(dot => {
    dot.classList.toggle("active", Number(dot.dataset.step) === n);
  });

  if(successMsg) successMsg.style.display = "none";
  if(confirmBtn){
    confirmBtn.disabled = false;
    confirmBtn.textContent = "Confirm booking";
  }
}

function getBookingData(){
  return {
    service: service?.value || "",
    date: date?.value || "",
    time: time?.value || "",
    guests: guests?.value || "",
    preference: preference?.value || "",
    name: nameInput?.value || "",
    phone: phoneInput?.value || "",
    email: emailInput?.value || "",
    requests: requestsInput?.value || ""
  };
}

function formatSummary(){
  const d = getBookingData();
  return `
    <strong>Service:</strong> ${d.service || "—"}<br/>
    <strong>Date:</strong> ${d.date || "—"}<br/>
    <strong>Time:</strong> ${d.time || "—"}<br/>
    <strong>Guests:</strong> ${d.guests || "—"}<br/>
    <strong>Preference:</strong> ${d.preference || "—"}<br/>
  `;
}

function formatFullSummary(){
  const d = getBookingData();
  const req = d.requests.trim() || "None";

  return `
    ${formatSummary()}
    <hr style="border:0;border-top:1px solid rgba(255,255,255,0.08);margin:10px 0;">
    <strong>Name:</strong> ${d.name || "—"}<br/>
    <strong>Phone:</strong> ${d.phone || "—"}<br/>
    <strong>Email:</strong> ${d.email || "—"}<br/>
    <strong>Requests:</strong> ${req}
  `;
}

function updateLiveSummary(){
  if(liveSummaryBox) liveSummaryBox.innerHTML = formatSummary();
}

[service, date, time, guests, preference, nameInput, phoneInput, emailInput, requestsInput]
  .forEach(el => {
    el?.addEventListener("input", updateLiveSummary);
    el?.addEventListener("change", updateLiveSummary);
  });

updateLiveSummary();

toStep2?.addEventListener("click", () => {
  if(!date?.checkValidity() || !time?.checkValidity() || !guests?.checkValidity()){
    stepPanels[0]?.reportValidity();
    return;
  }
  showStep(2);
});

backTo1?.addEventListener("click", () => showStep(1));

toStep3?.addEventListener("click", () => {
  if(!nameInput?.checkValidity() || !phoneInput?.checkValidity()){
    stepPanels[1]?.reportValidity();
    return;
  }

  if(summaryBox) summaryBox.innerHTML = formatFullSummary();
  showStep(3);
});

backTo2?.addEventListener("click", () => showStep(2));

confirmBtn?.addEventListener("click", () => {
  if(summaryBox) summaryBox.innerHTML = formatFullSummary();

  if(successMsg) successMsg.style.display = "block";
  confirmBtn.disabled = true;
  confirmBtn.textContent = "Confirmed";

  const d = getBookingData();
  const msg = encodeURIComponent(
    `Hello Paradise, I'd like to book.\n` +
    `Service: ${d.service}\nDate: ${d.date}\nTime: ${d.time}\nGuests: ${d.guests}\nPreference: ${d.preference}\n\n` +
    `Name: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nRequests: ${d.requests.trim() || "None"}`
  );

  window.open(`https://wa.me/254708595807?text=${msg}`, "_blank");
});


// ===== Lightbox (Gallery + Vibe) =====
// NEW: include vibe images too
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

// combine gallery + vibe images
const allImages = Array.from(
  document.querySelectorAll(".gallery-tile img, .vibe-tile img")
);

let currentIndex = 0;

function openLightbox(index){
  currentIndex = index;
  const img = allImages[currentIndex];
  if(!img) return;

  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt || "Image";

  // caption from figcaption if present
  const captionEl = img.closest("figure")?.querySelector("figcaption");
  lightboxCaption.textContent = captionEl ? captionEl.textContent : "";

  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox(){
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function showNext(){
  if(!allImages.length) return;
  currentIndex = (currentIndex + 1) % allImages.length;
  openLightbox(currentIndex);
}

function showPrev(){
  if(!allImages.length) return;
  currentIndex = (currentIndex - 1 + allImages.length) % allImages.length;
  openLightbox(currentIndex);
}

// bind click
allImages.forEach((img, i) => {
  img.style.cursor = "zoom-in";
  img.addEventListener("click", () => openLightbox(i));
});

lightboxClose?.addEventListener("click", closeLightbox);
lightboxNext?.addEventListener("click", showNext);
lightboxPrev?.addEventListener("click", showPrev);

lightbox?.addEventListener("click", (e) => {
  if(e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if(!lightbox?.classList.contains("open")) return;
  if(e.key === "Escape") closeLightbox();
  if(e.key === "ArrowRight") showNext();
  if(e.key === "ArrowLeft") showPrev();
});
