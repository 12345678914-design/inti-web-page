// Escena del sol: el avance del desplazamiento dentro de .escena (0..1) decide
// dónde está el sol. Bajar lo hace salir y luego ponerse; subir lo revierte,
// porque todo se calcula a partir de la posición, no de un reloj.

import { Estrellas } from "./estrellas";

type RGB = [number, number, number];

interface Paleta {
  arriba: RGB;
  abajo: RGB;
}

// Colores del cielo según la altura del sol
const NOCHE: Paleta = { arriba: [8, 12, 34], abajo: [27, 33, 74] };
const ALBA: Paleta = { arriba: [48, 58, 122], abajo: [247, 152, 84] };
const DIA: Paleta = { arriba: [44, 128, 222], abajo: [176, 222, 255] };

// Hasta dónde llega el sol al cargar la página (amanecer automático)
const INICIO = 0.1;

const limitar = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
const suave = (a: number, b: number, v: number): number => {
  const t = limitar((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mezclar = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const css = (c: RGB): string => `rgb(${c.map((v) => Math.round(v)).join(" ")})`;

interface Frase {
  el: HTMLElement;
  desde: number;
  hasta: number;
}

export class Escena {
  private readonly raiz: HTMLElement;
  private readonly sol: HTMLElement;
  private readonly frases: Frase[];
  private readonly estrellas: Estrellas;
  private readonly sinMovimiento: boolean;

  private objetivo = INICIO; // a dónde debe ir el sol (según el desplazamiento)
  private actual = 0; // dónde está dibujado (lo persigue con suavidad)
  private visible = true;
  private cuadro = 0;

  constructor(raiz: HTMLElement) {
    this.raiz = raiz;
    this.sol = raiz.querySelector<HTMLElement>("#sol")!;
    this.estrellas = new Estrellas(raiz.querySelector<HTMLCanvasElement>("#estrellas")!);
    this.frases = [...raiz.querySelectorAll<HTMLElement>(".frase")].map((el) => ({
      el,
      desde: Number(el.dataset.desde),
      hasta: Number(el.dataset.hasta),
    }));
    this.sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Con «reducir movimiento» no hay amanecer automático ni inercia
    if (this.sinMovimiento) this.actual = this.calcularObjetivo();

    window.addEventListener("scroll", () => this.alDesplazar(), { passive: true });
    window.addEventListener("resize", () => {
      this.estrellas.ajustar();
      this.alDesplazar();
    });
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.pedirCuadro();
    }).observe(raiz);

    this.alDesplazar();
  }

  /** Avance del desplazamiento dentro de la escena, de 0 a 1. */
  private avance(): number {
    const caja = this.raiz.getBoundingClientRect();
    const recorrido = caja.height - window.innerHeight;
    return recorrido > 0 ? limitar(-caja.top / recorrido) : 0;
  }

  /** Posición del sol en su arco (0 = bajo el horizonte izquierdo, 1 = puesto a la derecha). */
  private calcularObjetivo(): number {
    return INICIO + (1 - INICIO) * limitar(this.avance() / 0.92);
  }

  private alDesplazar(): void {
    this.objetivo = this.calcularObjetivo();
    this.pintarFrases(this.avance());
    this.pedirCuadro();
  }

  private pedirCuadro(): void {
    if (!this.cuadro) this.cuadro = requestAnimationFrame((t) => this.dibujar(t));
  }

  private dibujar(tiempo: number): void {
    this.cuadro = 0;
    const diferencia = this.objetivo - this.actual;
    this.actual = this.sinMovimiento || Math.abs(diferencia) < 0.0005
      ? this.objetivo
      : this.actual + diferencia * 0.09;

    const nocturno = this.pintarCielo(this.actual);
    this.estrellas.dibujar(nocturno, this.sinMovimiento ? 0 : tiempo);

    // Seguir animando mientras el sol no llegue o haya estrellas titilando
    const quedanEstrellas = nocturno > 0.01 && !this.sinMovimiento;
    if (this.visible && (this.actual !== this.objetivo || quedanEstrellas)) this.pedirCuadro();
  }

  /** Coloca el sol y tiñe el cielo; devuelve cuánto se ven las estrellas (0..1). */
  private pintarCielo(t: number): number {
    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    const horizonte = alto * 0.8; // donde empiezan los valles de las montañas
    const tope = alto * 0.14; // punto más alto del arco
    const radio = Math.min(ancho, alto) * 0.11;
    const bajo = Math.max(radio * 2.2, alto * 0.24); // cuánto baja tras las montañas al ponerse

    // Arco: de abajo-izquierda, pasando por lo alto, a abajo-derecha
    const angulo = Math.PI * t;
    const x = ancho * (0.5 - 0.4 * Math.cos(angulo));
    const elevacion = Math.sin(angulo); // 0 en los extremos, 1 arriba
    const y = horizonte + bajo - elevacion * (horizonte - tope + bajo);

    // Altura real sobre el horizonte (negativa = escondido)
    const altura = (horizonte - y) / (horizonte - tope);
    const luz = limitar(altura * 1.6);
    const ocultoAlFinal = t > 0.5;

    // Cielo: noche -> alba -> día según la altura
    let paleta: Paleta;
    if (altura < 0) {
      const n = suave(0, -0.35, altura);
      paleta = { arriba: mezclar(ALBA.arriba, NOCHE.arriba, n), abajo: mezclar(ALBA.abajo, NOCHE.abajo, n) };
    } else {
      const d = suave(0, 0.55, altura);
      paleta = { arriba: mezclar(ALBA.arriba, DIA.arriba, d), abajo: mezclar(ALBA.abajo, DIA.abajo, d) };
    }

    const s = this.raiz.style;
    s.setProperty("--cielo-arriba", css(paleta.arriba));
    s.setProperty("--cielo-abajo", css(paleta.abajo));
    s.setProperty("--luz", luz.toFixed(3));
    // El sol se enrojece cerca del horizonte
    s.setProperty("--sol-calidez", (1 - suave(0, 0.5, altura)).toFixed(3));
    this.sol.style.transform = `translate3d(${x - radio}px, ${y - radio}px, 0)`;
    this.sol.style.setProperty("--radio", `${radio}px`);

    // Estrellas: un poco antes del amanecer y del todo al anochecer
    const alAmanecer = ocultoAlFinal ? 0 : 1 - suave(-0.3, 0.05, altura);
    const alAnochecer = ocultoAlFinal ? suave(0.05, -0.4, altura) : 0;
    return Math.max(alAmanecer * 0.6, alAnochecer);
  }

  private pintarFrases(p: number): void {
    for (const f of this.frases) {
      // La portada ya se ve al cargar; las demás entran y salen
      const entra = f.desde === 0 ? 1 : suave(f.desde, f.desde + 0.05, p);
      const sale = 1 - suave(f.hasta - 0.05, f.hasta, p);
      const o = Math.min(entra, sale);
      f.el.style.opacity = o.toFixed(3);
      f.el.style.transform = `translate3d(0, ${((1 - entra) * 40 - (1 - sale) * 40).toFixed(1)}px, 0)`;
      f.el.style.visibility = o < 0.01 ? "hidden" : "visible";
      f.el.setAttribute("aria-hidden", o < 0.5 ? "true" : "false");
    }
  }
}
