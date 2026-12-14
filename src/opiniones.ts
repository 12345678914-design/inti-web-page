// Opiniones REALES de usuarios, copiadas de la fuente con su permiso.
// No inventes opiniones: la publicidad con testimonios falsos es engañosa
// (y está sancionada por la ley de protección al consumidor).
//
// Formato:
//   { nombre: "María P.", rol: "Docente, Huánuco", texto: "…", fuente: "https://sourceforge.net/…" }

export interface Opinion {
  nombre: string;
  rol?: string;
  texto: string;
  estrellas?: number; // 1..5, si la fuente la tiene
  fuente: string; // enlace donde se publicó
}

export const OPINIONES: Opinion[] = [];

/** Pinta las opiniones; si aún no hay, deja la invitación a opinar. */
export function pintarOpiniones(contenedor: HTMLElement): void {
  if (OPINIONES.length === 0) return;
  contenedor.replaceChildren(
    ...OPINIONES.map((o) => {
      const tarjeta = document.createElement("figure");
      tarjeta.className = "opinion tarjeta";
      if (o.estrellas) {
        const e = document.createElement("div");
        e.className = "opinion-estrellas";
        e.setAttribute("aria-label", `${o.estrellas} de 5 estrellas`);
        e.textContent = "★".repeat(o.estrellas) + "☆".repeat(5 - o.estrellas);
        tarjeta.append(e);
      }
      const cita = document.createElement("blockquote");
      cita.textContent = `«${o.texto}»`;
      const pie = document.createElement("figcaption");
      const enlace = document.createElement("a");
      enlace.href = o.fuente;
      enlace.rel = "noopener";
      enlace.textContent = o.nombre;
      pie.append(enlace, o.rol ? ` · ${o.rol}` : "");
      tarjeta.append(cita, pie);
      return tarjeta;
    }),
  );
}
