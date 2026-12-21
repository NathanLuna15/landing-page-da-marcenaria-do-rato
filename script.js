// Troca de vídeo do hero por breakpoint
const video = document.querySelector(".hero-video");
const mq = window.matchMedia("(max-width: 767px)");
const header = document.querySelector(".header");
const progressBar = document.querySelector(".scroll-progress");

function aplicarVideo() {
  if (!video) return;

  const src = mq.matches ? "assets/hero-mobile.mp4" : "assets/hero-desktop.mp4";
  if (video.getAttribute("src") !== src) {
    video.setAttribute("src", src);
    video.load();
    video.play().catch(() => {});
  }
}

aplicarVideo();
mq.addEventListener("change", aplicarVideo);

// Stagger leve dentro de containers [data-reveal="stagger"]
document.querySelectorAll('[data-reveal="stagger"]').forEach((group) => {
  group.querySelectorAll("[data-reveal-item]").forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index * 70, 280)}ms`);
  });
});

// Reveal ao entrar na viewport
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll("[data-reveal-item]");

if (prefersReducedMotion) {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -30px 0px" }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

// Progresso de scroll, estado do header e border-radius da imagem via rAF
const aboutFrame = document.querySelector(".about-frame");
const imagensServicos = document.querySelectorAll(".service-media img");
let ticking = false;

function atualizarScroll() {
  const scrollTop = window.scrollY;
  const vh = window.innerHeight || 1;
  const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 1);
  const ratio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

  if (progressBar) {
    progressBar.style.transform = `scaleX(${ratio})`;
  }
  if (header) {
    header.classList.toggle("is-scrolled", scrollTop > 24);
  }

  if (aboutFrame) {
    const rect = aboutFrame.getBoundingClientRect();

    // 0 = imagem entrando por baixo | 1 = imagem no meio da tela
    const distancia = vh / 2 + rect.height / 2;
    const progress = Math.min(Math.max((vh - rect.top) / distancia, 0), 1);

    const maxRadius = window.innerWidth < 768 ? 56 : 88;
    const radius = maxRadius * (1 - progress);
    const scale = 0.94 + 0.06 * progress;

    aboutFrame.style.borderRadius = `${radius.toFixed(1)}px`;
    aboutFrame.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
  }

  // Imagens de Serviços: abrem de cima pra baixo conforme o scroll
  imagensServicos.forEach((img) => {
    const topo = img.parentElement.getBoundingClientRect().top;

    // 0 = topo da imagem quase no fim da tela | 1 = topo perto do alto
    const progress = Math.min(Math.max((vh * 0.85 - topo) / (vh * 0.6), 0), 1);

    img.style.clipPath = `inset(0 0 ${((1 - progress) * 100).toFixed(1)}% 0)`;
    img.style.transform = `scale(${(1.08 - 0.08 * progress).toFixed(3)})`;
  });

  ticking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(atualizarScroll);
    }
  },
  { passive: true }
);

window.addEventListener("resize", atualizarScroll, { passive: true });
atualizarScroll();