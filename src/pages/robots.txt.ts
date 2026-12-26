import { SITE_URL, isIndexable } from "../config/site";

// Con `noindex` no se bloquea el rastreo: Google tiene que poder leer la
// página para ver la etiqueta. El mapa se anuncia cuando el sitio se abre.
export function GET() {
  const lines = ["User-agent: *", "Allow: /"];
  if (isIndexable) lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  return new Response(`${lines.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
