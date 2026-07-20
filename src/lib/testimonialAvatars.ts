// Retratos genéricos de personas para los testimonios (de ejemplo).
// Se sirven desde randomuser.me, un banco gratuito de fotos placeholder de
// uso libre. Son imágenes externas: si el CDN no responde, ImageCard degrada
// al placeholder ilustrado mediante su manejador onError.
//
// El orden alterna mujer / hombre para que coincida de forma natural con el
// patrón de nombres de la home (F, M, F, M, F, M) y se vea más real.
const TESTIMONIAL_AVATARS = [
  "https://randomuser.me/api/portraits/women/44.jpg",
  "https://randomuser.me/api/portraits/men/32.jpg",
  "https://randomuser.me/api/portraits/women/68.jpg",
  "https://randomuser.me/api/portraits/men/75.jpg",
  "https://randomuser.me/api/portraits/women/65.jpg",
  "https://randomuser.me/api/portraits/men/46.jpg",
  "https://randomuser.me/api/portraits/women/90.jpg",
  "https://randomuser.me/api/portraits/men/54.jpg",
] as const;

/** Devuelve una foto de retrato distinta y estable para el testimonio `index`. */
export function testimonialAvatar(index: number): string {
  return TESTIMONIAL_AVATARS[index % TESTIMONIAL_AVATARS.length];
}
