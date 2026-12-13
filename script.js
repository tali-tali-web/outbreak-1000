const daySlider = document.querySelector("#daySlider");
const dayLabel = document.querySelector("#dayLabel");
const trackFill = document.querySelector("#trackFill");
const timeDial = document.querySelector("#timeDial");
const survivors = document.querySelector("#survivors");
const infected = document.querySelector("#infected");
const safeZones = document.querySelector("#safeZones");
const roadLinks = document.querySelector("#roadLinks");
const eventDay = document.querySelector("#eventDay");
const eventText = document.querySelector("#eventText");
const populationDelta = document.querySelector("#populationDelta");
const runStatus = document.querySelector("#runStatus");
const playButton = document.querySelector("#playButton");
const playIcon = document.querySelector("#playIcon");
const speedButton = document.querySelector("#speedButton");
const toast = document.querySelector("#toast");

let playing = false;
let playTimer = null;
let speedIndex = 1;
const speeds = [1, 5, 10];

const events = [
  { day: 10, text: "University camp established. Forty thousand survivors sheltered." },
  { day: 260, text: "River evacuation suspended. Northbank crossing destabilized." },
  { day: 520, text: "Bridge 08 sealed. Civilian movement redirected north." },
  { day: 720, text: "East-west crossing reopened. Brute cluster detected." },
  { day: 920, text: "Gate Town perimeter reinforced. Sleeper activity rising." }
];

function formatNumber(value) {
  return Math.round(value).toLocaleString("en-US");
}

function updateSimulation(day) {
  const progress = day / 1000;
  dayLabel.textContent = `DAY ${String(day).padStart(3, "0")}`;
  eventDay.textContent = day;
  trackFill.style.width = `${progress * 100}%`;
  timeDial.style.background = `conic-gradient(var(--gold) ${progress * 100}%, #34352f 0)`;
  timeDial.querySelector("b").textContent = `${Math.round(progress * 100)}%`;

  const survivorValue = 2_000_000 - day * 1810 - Math.sin(progress * Math.PI) * 30000;
  const infectedValue = day * 590 + Math.sin(progress * 8) * 18000;
  survivors.textContent = formatNumber(Math.max(survivorValue, 184620));
  infected.textContent = formatNumber(Math.max(infectedValue, 612490));
  safeZones.textContent = String(Math.max(2, 8 - Math.floor(day / 180))).padStart(2, "0");
  roadLinks.textContent = String(Math.max(12, 44 - Math.floor(day / 30))).padStart(2, "0");

  const nearest = events.reduce((a, b) =>
    Math.abs(b.day - day) < Math.abs(a.day - day) ? b : a
  );
  eventText.textContent = nearest.text;
  populationDelta.textContent = `${day > 600 ? "-" : ""}${formatNumber(7000 + day * 10)}`;
  runStatus.textContent = String(day).padStart(3, "0");

  document.querySelectorAll(".chapter").forEach((chapter) => {
    chapter.style.borderColor = Math.abs(Number(chapter.dataset.day) - day) < 25 ? "var(--gold)" : "";
  });
}

daySlider.addEventListener("input", (event) => updateSimulation(Number(event.target.value)));

document.querySelectorAll(".chapter").forEach((chapter) => {
  chapter.addEventListener("click", () => {
    daySlider.value = chapter.dataset.day;
    updateSimulation(Number(chapter.dataset.day));
  });
});

playButton.addEventListener("click", () => {
  playing = !playing;
  playIcon.textContent = playing ? "Ⅱ" : "▶";

  if (playing) {
    playTimer = setInterval(() => {
      let next = Number(daySlider.value) + speeds[speedIndex];
      if (next > 1000) next = 1;
      daySlider.value = next;
      updateSimulation(next);
    }, 80);
  } else {
    clearInterval(playTimer);
  }
});

speedButton.addEventListener("click", () => {
  speedIndex = (speedIndex + 1) % speeds.length;
  speedButton.textContent = `${speeds[speedIndex]}×`;
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    showToast(`${link.textContent.trim()} view selected`);
  });
});

document.querySelectorAll(".segment button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segment button").forEach((item) => item.classList.remove("segment-active"));
    button.classList.add("segment-active");
    showToast(`${button.textContent.trim()} map layer`);
  });
});

document.querySelectorAll(".class-row").forEach((row) => {
  row.addEventListener("click", () => {
    document.querySelectorAll(".class-row").forEach((item) => item.classList.remove("active"));
    row.classList.add("active");
  });
});

document.querySelectorAll(".map-marker").forEach((marker) => {
  marker.addEventListener("click", () => showToast(marker.dataset.marker));
});

document.querySelectorAll(".survivor").forEach((survivor) => {
  survivor.addEventListener("click", () => showToast(`Tracking ${survivor.dataset.person}`));
});

document.querySelector("#logButton").addEventListener("click", () => showToast("Field log opened"));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 1800);
}

updateSimulation(520);
