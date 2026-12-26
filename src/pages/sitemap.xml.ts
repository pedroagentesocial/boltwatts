import { buildPath, languages, routeMap } from "../i18n/config";
import { projectsCatalog } from "../data/projectsExperience";
import { localizedUrls } from "../lib/seo";

// Se arma aquí y no con @astrojs/sitemap, que se quitó porque fallaba en Vercel.
export function GET() {
  const paths = [
    ...(Object.keys(routeMap) as Array<keyof typeof routeMap>).map((route) => buildPath("en", route)),
    ...projectsCatalog.map((project) => `${buildPath("en", "projects")}/${project.slug}`),
  ];
  const urls = paths.flatMap((path) => {
    const alternates = localizedUrls(path);
    const links = [...languages.map(({ code }) => [code, alternates[code]]), ["x-default", alternates.en]]
      .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
      .join("");
    return languages.map(({ code }) => `<url><loc>${alternates[code]}</loc>${links}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
