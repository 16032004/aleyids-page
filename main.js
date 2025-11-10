// ===============================
// CONFIGURACIÓN GENERAL
// ===============================
const PROJECT_NAME = "ALEYDIS"; // cambia aquí si quieres otro texto

// Música de fondo
const bgMusic = document.getElementById("bg-music");
let musicStarted = false;

function tryStartMusic() {
  if (musicStarted) return;
  musicStarted = true;
  if (!bgMusic) return;

  bgMusic.volume = 0.7;
  bgMusic.muted = false;

  bgMusic.play().catch(() => {
    console.log("El navegador bloqueó el autoplay. Se intentará al hacer click.");
    musicStarted = false;
  });
}

// Intentar autoplay al cargar
window.addEventListener("load", tryStartMusic);

// Fallback: primer click
document.addEventListener("click", () => {
  tryStartMusic();
}, { once: true });


// ===============================
// TÍTULO (entrada + salto)
// ===============================
const titleContainer = document.getElementById("title");

function createTitleLetters() {
  titleContainer.innerHTML = "";

  [...PROJECT_NAME].forEach((char, index) => {
    const span = document.createElement("span");
    span.classList.add("letter");
    span.textContent = char === " " ? "\u00A0" : char;

    // Animación de entrada escalonada
    setTimeout(() => {
      span.classList.add("enter");
    }, 80 * index);

    // Click -> salto
    span.addEventListener("click", (e) => {
      e.stopPropagation();
      span.classList.remove("jump");
      void span.offsetWidth; // reinicia animación
      span.classList.add("jump");
    });

    span.addEventListener("animationend", () => {
      span.classList.remove("jump");
    });

    titleContainer.appendChild(span);
  });
}

createTitleLetters();


// ===============================
// FLORES CAYENDO (CANVAS)
// ===============================
const canvas = document.getElementById("flowers");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Menos flores + más ligeras para que no se trabe
const flowers = [];
const flowerChars = ["✿", "❀", "🌸", "🌺"];
const flowerColors = ["#ff77b7", "#ffb5e8", "#ffd1dc", "#b5e8ff", "#e7ffb5"];

function createFlower() {
  const size = Math.random() * 18 + 16; // 16–34 px (un poco más pequeñas)
  const flower = {
    x: Math.random() * canvas.width,
    y: -size - Math.random() * canvas.height,
    vy: Math.random() * 1.4 + 1.2,   // velocidad vertical (rápida pero fluida)
    drift: (Math.random() - 0.5) * 0.35,
    size,
    char: flowerChars[Math.floor(Math.random() * flowerChars.length)],
    color: flowerColors[Math.floor(Math.random() * flowerColors.length)],
    rotation: Math.random() * Math.PI * 2,
    vRotation: (Math.random() - 0.5) * 0.02,
  };
  flowers.push(flower);
}

// 🔽 ANTES teníamos 60, ahora 36 para mejorar rendimiento
for (let i = 0; i < 36; i++) {
  createFlower();
}

function updateFlowers() {
  for (const f of flowers) {
    f.y += f.vy;
    f.x += f.drift;
    f.rotation += f.vRotation;

    if (f.y - f.size > canvas.height) {
      f.y = -f.size;
      f.x = Math.random() * canvas.width;
    }
    if (f.x < -f.size) f.x = canvas.width + f.size;
    if (f.x > canvas.width + f.size) f.x = -f.size;
  }
}

function drawFlowers() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const f of flowers) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);

    // Pastel glow más ligero (menos pesado que antes)
    ctx.font = `${f.size}px serif`;
    ctx.fillStyle = f.color;
    ctx.shadowColor = "rgba(255, 255, 255, 0.6)";
    ctx.shadowBlur = 4; // antes 8–10, ahora más ligero

    ctx.fillText(f.char, 0, 0);
    ctx.restore();
  }
}

// Click en flor = desaparece
canvas.addEventListener("click", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  let closestIndex = -1;
  let closestDist = Infinity;

  flowers.forEach((f, idx) => {
    const dx = f.x - x;
    const dy = f.y - y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < closestDist && dist < f.size * 0.8) {
      closestDist = dist;
      closestIndex = idx;
    }
  });

  if (closestIndex !== -1) {
    flowers.splice(closestIndex, 1);
    // Repone una nueva luego para que siga habiendo muchas, pero sin spam
    setTimeout(createFlower, 400);
  }
});

function animate() {
  updateFlowers();
  drawFlowers();
  requestAnimationFrame(animate);
}
animate();
