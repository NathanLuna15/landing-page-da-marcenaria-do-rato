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
const videoStage = document.querySelector("[data-video-reveal]");

if (prefersReducedMotion) {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
  videoStage?.classList.add("is-in-view");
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

  if (videoStage) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in-view");
          videoObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.25, rootMargin: "0px 0px -40px 0px" }
    );

    videoObserver.observe(videoStage);
  }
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
    const distancia = vh / 2 + rect.height / 2;
    const progress = Math.min(Math.max((vh - rect.top) / distancia, 0), 1);

    const maxRadius = window.innerWidth < 768 ? 56 : 88;
    const radius = maxRadius * (1 - progress);
    const scale = 0.94 + 0.06 * progress;

    aboutFrame.style.borderRadius = `${radius.toFixed(1)}px`;
    aboutFrame.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(3)})`;
  }

  imagensServicos.forEach((img) => {
    const topo = img.parentElement.getBoundingClientRect().top;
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

/* ========== PARTES NOVAS ========== */

// Número da marcenaria, só números. Ex.: "5511999999999"
const WHATSAPP = "";

if (WHATSAPP) {
  const mensagem = encodeURIComponent("Olá! Vim pelo site e gostaria de um orçamento.");
  document.querySelectorAll(".whatsapp-link").forEach((link) => {
    link.href = `https://wa.me/${WHATSAPP}?text=${mensagem}`;
    link.target = "_blank";
    link.rel = "noopener";
  });
  document.querySelector(".contact-notice")?.remove();
}

// Menu do celular
const menu = document.querySelector(".mobile-menu");
document.querySelector(".menu-toggle").addEventListener("click", () => menu.showModal());
menu.querySelector(".menu-close").addEventListener("click", () => menu.close());
menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => menu.close()));

// Foto ampliada
const lightbox = document.querySelector(".lightbox");
const fotoGrande = lightbox.querySelector("img");
document.querySelectorAll(".project-btn").forEach((botao) => {
  botao.addEventListener("click", () => {
    const foto = botao.querySelector("img");
    fotoGrande.src = foto.src;
    fotoGrande.alt = foto.alt;
    lightbox.showModal();
  });
});
lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});

// Ano no rodapé
document.querySelector(".footer-year").textContent = new Date().getFullYear();

/* ---------- Animações que acompanham o scroll ---------- */
const heroTexto = document.querySelector(".hero-content");
const titulos = document.querySelectorAll(".section-title");
const fotosProjetos = document.querySelectorAll(".project-btn img");

function progresso(el, inicio, fim) {
  if (!el) return 1;
  const vh = window.innerHeight;
  const topo = el.getBoundingClientRect().top;
  return Math.min(Math.max((vh * inicio - topo) / (vh * (inicio - fim)), 0), 1);
}

function animarScroll() {
  if (heroTexto && video) {
    const h = Math.min(window.scrollY / window.innerHeight, 1);
    heroTexto.style.translate = `0 ${(-90 * h).toFixed(1)}px`;
    heroTexto.style.opacity = Math.max(1 - h * 1.2, 0);
    video.style.scale = 1 + 0.15 * h;
  }

  titulos.forEach((t) => {
    const p = progresso(t.parentElement, 1, 0.55);
    t.style.translate = `${(-60 * (1 - p)).toFixed(1)}px 0`;
  });

  fotosProjetos.forEach((img) => {
    const p = progresso(img.closest(".project"), 0.95, 0.45);
    img.style.clipPath = `inset(0 0 ${((1 - p) * 100).toFixed(1)}% 0)`;
    img.style.scale = 1.2 - 0.2 * p;
  });
}

if (!prefersReducedMotion) {
  window.addEventListener("scroll", () => requestAnimationFrame(animarScroll), { passive: true });
  window.addEventListener("resize", animarScroll);
  animarScroll();
}

// Linha do processo: a bolinha desce junto com a rolagem e acende os números
function moverLinha() {
  const timeline = document.querySelector(".timeline");
  const fill = document.querySelector(".timeline-fill");
  if (!timeline || !fill) return;

  const meio = window.innerHeight * 0.5;
  const caixa = timeline.getBoundingClientRect();
  const quanto = Math.min(Math.max((meio - caixa.top) / caixa.height, 0), 1);

  fill.style.height = `${quanto * 100}%`;

  document.querySelectorAll(".step").forEach((etapa) => {
    etapa.classList.toggle("ativa", etapa.getBoundingClientRect().top < meio);
  });
}

window.addEventListener("scroll", moverLinha, { passive: true });
window.addEventListener("resize", moverLinha);
moverLinha();

// Projetos no celular: entram pelos lados acompanhando a rolagem
function animarProjetosMobile() {
  const celular = window.matchMedia("(max-width: 767px)").matches;
  const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tela = window.innerHeight;

  document.querySelectorAll(".project").forEach((projeto, i) => {
    const foto = projeto.querySelector(".project-btn");
    const img = foto?.querySelector("img");
    if (!foto || !img) return;

    if (!celular || semAnimacao) {
      foto.style.translate = "";
      foto.style.rotate = "";
      img.style.objectPosition = "";
      return;
    }

    const caixa = projeto.getBoundingClientRect();
    const entrada = Math.min(Math.max((tela - caixa.top) / (tela * 0.6), 0), 1);
    const passagem = Math.min(Math.max((tela - caixa.top) / (tela + caixa.height), 0), 1);
    const lado = i % 2 === 0 ? -1 : 1;

    foto.style.translate = `${lado * 45 * (1 - entrada)}% 0`;
    foto.style.rotate = `${lado * 6 * (1 - entrada)}deg`;
    img.style.objectPosition = `50% ${passagem * 100}%`;
  });
}

window.addEventListener("scroll", animarProjetosMobile, { passive: true });
window.addEventListener("resize", animarProjetosMobile);
animarProjetosMobile();