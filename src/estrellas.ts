// Cielo estrellado en un <canvas>; se dibuja solo cuando hay estrellas visibles.

interface Estrella {
  x: number; // 0..1 del ancho
  y: number; // 0..1 del alto
  r: number; // radio en px CSS
  fase: number;
  velocidad: number;
}

export class Estrellas {
  private readonly lienzo: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly lista: Estrella[];
  private ultimaVisibilidad = -1;

  constructor(lienzo: HTMLCanvasElement) {
    this.lienzo = lienzo;
    this.ctx = lienzo.getContext("2d")!;
    // Semilla fija: las mismas estrellas en cada visita
    let semilla = 7;
    const azar = (): number => {
      semilla = (semilla * 16807) % 2147483647;
      return semilla / 2147483647;
    };
    this.lista = Array.from({ length: 220 }, () => ({
      x: azar(),
      y: Math.pow(azar(), 1.4) * 0.72, // más densas arriba
      r: 0.4 + azar() * 1.3,
      fase: azar() * Math.PI * 2,
      velocidad: 0.6 + azar() * 1.8,
    }));
    this.ajustar();
  }

  ajustar(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.lienzo.width = Math.round(window.innerWidth * dpr);
    this.lienzo.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ultimaVisibilidad = -1;
  }

  /** visibilidad 0..1; tiempo en ms (0 = sin titileo). */
  dibujar(visibilidad: number, tiempo: number): void {
    if (visibilidad <= 0.01 && this.ultimaVisibilidad <= 0.01) return;
    this.ultimaVisibilidad = visibilidad;
    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    this.ctx.clearRect(0, 0, ancho, alto);
    if (visibilidad <= 0.01) return;

    for (const e of this.lista) {
      const titileo = tiempo ? 0.65 + 0.35 * Math.sin(tiempo / 1000 * e.velocidad + e.fase) : 1;
      this.ctx.globalAlpha = visibilidad * titileo;
      this.ctx.fillStyle = "#fff";
      this.ctx.beginPath();
      this.ctx.arc(e.x * ancho, e.y * alto, e.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
  }
}
