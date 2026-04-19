import * as cheerio from "cheerio";

export interface OrdenDelDia {
  id: string;
  title: string;
  date: string; // ISO
  url: string;
  excerpt?: string;
}

const BASE_URL = process.env.CONSEJO_BASE_URL ?? "https://consejomagistratura.gov.ar";
const CATEGORY_SLUG = process.env.CONSEJO_OODD_CATEGORY_SLUG ?? "oodd";

/**
 * Decodifica entidades HTML básicas en un string.
 */
function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, "\u201C")
    .replace(/&#8221;/g, "\u201D")
    .replace(/&#8211;/g, "\u2013")
    .replace(/&#8212;/g, "\u2014")
    .replace(/&hellip;/g, "\u2026")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)))
    .replace(/<[^>]+>/g, "")
    .trim();
}

/**
 * Intenta obtener los posts mediante la REST API de WordPress.
 * Es la vía preferida porque devuelve JSON estructurado.
 */
async function fetchFromRestApi(perPage = 50, page = 1): Promise<OrdenDelDia[] | null> {
  try {
    // Primero obtenemos el ID numérico de la categoría
    const catRes = await fetch(
      `${BASE_URL}/wp-json/wp/v2/categories?slug=${encodeURIComponent(CATEGORY_SLUG)}`,
      { next: { revalidate: 3600 } }
    );
    if (!catRes.ok) return null;
    const cats = (await catRes.json()) as Array<{ id: number; slug: string }>;
    if (!Array.isArray(cats) || cats.length === 0) return null;
    const catId = cats[0].id;

    const postsRes = await fetch(
      `${BASE_URL}/wp-json/wp/v2/posts?categories=${catId}&per_page=${perPage}&page=${page}&_fields=id,date,link,title,excerpt`,
      { next: { revalidate: 1800 } }
    );
    if (!postsRes.ok) return null;
    const posts = (await postsRes.json()) as Array<{
      id: number;
      date: string;
      link: string;
      title: { rendered: string };
      excerpt?: { rendered: string };
    }>;
    if (!Array.isArray(posts)) return null;

    return posts.map((p) => ({
      id: String(p.id),
      title: decodeHtml(p.title?.rendered ?? ""),
      date: new Date(p.date).toISOString(),
      url: p.link,
      excerpt: p.excerpt?.rendered ? decodeHtml(p.excerpt.rendered) : undefined,
    }));
  } catch (err) {
    console.warn("[wordpress] REST API no disponible:", err);
    return null;
  }
}

/**
 * Fallback: scraping del HTML de la página de categoría.
 * Usa selectores defensivos comunes en temas de WordPress.
 */
async function fetchFromHtml(): Promise<OrdenDelDia[]> {
  const url = `${BASE_URL}/index.php/category/${CATEGORY_SLUG}/`;
  const res = await fetch(url, {
    next: { revalidate: 1800 },
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; AgendaConsejoBot/1.0; +https://github.com/hernanleok/agenda-consejo-magistratura)",
    },
  });
  if (!res.ok) {
    throw new Error(`No se pudo obtener la página: ${res.status} ${res.statusText}`);
  }
  const html = await res.text();
  const $ = cheerio.load(html);

  const results: OrdenDelDia[] = [];
  const seen = new Set<string>();

  const articleSelectors = [
    "article",
    ".post",
    ".entry",
    ".hentry",
    "li.post",
    ".blog-post",
  ];

  for (const sel of articleSelectors) {
    $(sel).each((_, el) => {
      const $el = $(el);
      const $title = $el.find(".entry-title a, h2 a, h3 a, h1 a, a.entry-title-link").first();
      const title = $title.text().trim() || $el.find("h2, h3, .entry-title").first().text().trim();
      const link =
        $title.attr("href") || $el.find("a").filter((_, a) => !!$(a).attr("href")).first().attr("href") || "";

      // Fecha: probar múltiples selectores
      let dateIso = "";
      const $time = $el.find("time").first();
      const datetime = $time.attr("datetime");
      if (datetime) {
        dateIso = new Date(datetime).toISOString();
      } else {
        const dateText = $el
          .find(".entry-date, .posted-on, .date, .post-date")
          .first()
          .text()
          .trim();
        if (dateText) {
          const parsed = parseSpanishDate(dateText);
          if (parsed) dateIso = parsed;
        }
      }
      if (!dateIso) {
        // Intentar parsear fecha a partir del slug de la URL: /YYYY/MM/DD/
        const m = link.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
        if (m) {
          dateIso = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`).toISOString();
        }
      }
      if (!dateIso) dateIso = new Date().toISOString();

      const excerpt = $el.find(".entry-summary, .excerpt, p").first().text().trim() || undefined;

      if (title && link && !seen.has(link)) {
        seen.add(link);
        results.push({
          id: link,
          title: decodeHtml(title),
          date: dateIso,
          url: link.startsWith("http") ? link : new URL(link, BASE_URL).toString(),
          excerpt: excerpt ? decodeHtml(excerpt).slice(0, 240) : undefined,
        });
      }
    });
    if (results.length > 0) break;
  }

  return results;
}

const MESES_MAP: Record<string, number> = {
  enero: 0,
  ene: 0,
  febrero: 1,
  feb: 1,
  marzo: 2,
  mar: 2,
  abril: 3,
  abr: 3,
  mayo: 4,
  may: 4,
  junio: 5,
  jun: 5,
  julio: 6,
  jul: 6,
  agosto: 7,
  ago: 7,
  septiembre: 8,
  setiembre: 8,
  sep: 8,
  sept: 8,
  octubre: 9,
  oct: 9,
  noviembre: 10,
  nov: 10,
  diciembre: 11,
  dic: 11,
};

function parseSpanishDate(text: string): string | null {
  const cleaned = text.toLowerCase().replace(/de\s+/g, "").replace(/,/g, "").trim();
  const m = cleaned.match(/(\d{1,2})\s+([a-záéíóú]+)\s+(\d{4})/);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = MESES_MAP[m[2].replace(/[áéíóú]/g, (c) => ({ á: "a", é: "e", í: "i", ó: "o", ú: "u" }[c] ?? c))];
  const year = parseInt(m[3], 10);
  if (isNaN(day) || month === undefined || isNaN(year)) return null;
  return new Date(Date.UTC(year, month, day)).toISOString();
}

/**
 * Obtiene los órdenes del día, probando primero la REST API y luego scraping HTML.
 */
export async function getOrdenesDelDia(): Promise<{
  items: OrdenDelDia[];
  source: "rest-api" | "html-scraping";
}> {
  const viaRest = await fetchFromRestApi(100, 1);
  if (viaRest && viaRest.length > 0) {
    return { items: viaRest, source: "rest-api" };
  }
  const viaHtml = await fetchFromHtml();
  return { items: viaHtml, source: "html-scraping" };
}
