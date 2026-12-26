import { SITE_URL } from "../config/site";
import { switchLangPath, withBasePath } from "../i18n/config";

/** Dirección oficial de una página: dominio propio, sin la base de GitHub Pages y con `/` final. */
export function officialUrl(pathname: string): string {
  const base = withBasePath("");
  const path = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return `${SITE_URL}${path.replace(/\/*$/, "/")}`;
}

/** La misma página en cada idioma, para `hreflang` y el mapa del sitio. */
export function localizedUrls(pathname: string) {
  return {
    en: officialUrl(switchLangPath(pathname, "en")),
    es: officialUrl(switchLangPath(pathname, "es")),
  };
}
