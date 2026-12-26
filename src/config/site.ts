type Dato = string | undefined;

/**
 * Datos del negocio. Lo que todavía no existe se deja en `undefined`: así no se
 * muestra ni se le manda a Google un dato inventado.
 */
export const siteConfig = {
  /**
   * Mientras sea `false`, todo el sitio lleva `noindex` y robots.txt no anuncia
   * el mapa del sitio. Pasar a `true` cuando estén los datos de contacto, las
   * páginas legales revisadas y los proyectos reales.
   */
  indexable: false as boolean,
  // Sin teléfono, los botones "Llamar" quedan inertes.
  phoneHref: undefined as Dato,
  phoneNumber: undefined as Dato,
  email: undefined as Dato,
  address: {
    street: undefined as Dato,
    locality: undefined as Dato,
    region: undefined as Dato,
    postalCode: undefined as Dato,
    country: "US",
  },
  socialLinks: {
    instagram: undefined as Dato,
    facebook: undefined as Dato,
    linkedin: undefined as Dato,
    youtube: undefined as Dato,
  },
};

/** Dominio oficial: canónicas, idiomas y mapa apuntan aquí, también desde GitHub Pages. */
export const SITE_URL = "https://www.boltwatts.com";

/** La copia de GitHub Pages nunca se indexa. */
export const isIndexable =
  siteConfig.indexable && (import.meta.env.BASE_URL || "/").replace(/\/+$/, "") === "";
