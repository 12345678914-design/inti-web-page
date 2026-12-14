import "./style.css";
import { Escena } from "./escena";
import { pintarOpiniones } from "./opiniones";

const listaOpiniones = document.getElementById("lista-opiniones");
if (listaOpiniones) pintarOpiniones(listaOpiniones);

const escena = document.querySelector<HTMLElement>(".escena");
if (escena) new Escena(escena);

// Barra superior: se vuelve sólida al salir de la portada y su botón de
// descarga se enciende cuando la descarga grande ya no está a la vista.
const barra = document.querySelector<HTMLElement>("#barra");
const descarga = document.querySelector<HTMLElement>("#descargar");
const actualizarBarra = (): void => {
  if (!barra) return;
  barra.classList.toggle("barra-solida", window.scrollY > window.innerHeight * 0.6);
};
window.addEventListener("scroll", actualizarBarra, { passive: true });
actualizarBarra();

if (barra && descarga) {
  new IntersectionObserver(([e]) => {
    const pasada = !e.isIntersecting && e.boundingClientRect.top < 0;
    barra.classList.toggle("barra-descarga", pasada);
  }).observe(descarga);
}

// Elementos que aparecen al entrar en pantalla
const revelador = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) {
        e.target.classList.add("revelado");
        revelador.unobserve(e.target);
      }
    }
  },
  { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
);
document.querySelectorAll(".revelar").forEach((el) => revelador.observe(el));

// Copiar la suma SHA-256
document.querySelectorAll<HTMLButtonElement>("[data-copiar]").forEach((boton) => {
  boton.addEventListener("click", async () => {
    const texto = document.getElementById(boton.dataset.copiar ?? "")?.textContent?.trim() ?? "";
    try {
      await navigator.clipboard.writeText(texto);
      boton.textContent = "Copiada";
    } catch {
      boton.textContent = "Selecciónala y cópiala";
    }
    window.setTimeout(() => (boton.textContent = "Copiar"), 2000);
  });
});
