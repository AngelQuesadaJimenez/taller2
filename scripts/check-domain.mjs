import assert from "node:assert/strict";
import { basename } from "node:path";
import { setTimeout } from "node:timers/promises";

const production = "https://alternadorescr.com";
const httpsWww = "https://www.alternadorescr.com";
const productionOrigins = [production, httpsWww, "http://alternadorescr.com", "http://www.alternadorescr.com"];
const languages = { es: "es-CR", en: "en-US" };

function deploymentOrigin(env) {
  const project = env.CLOUDFLARE_PAGES_PROJECT ?? "";
  assert.match(project, /^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?$/, "Nombre del proyecto de Pages inválido.");
  const url = new URL(env.PREVIEW_URL);
  assert.equal(url.href, url.origin + "/", "Se requiere el origen de la vista previa sin ruta ni credenciales.");
  assert.equal(url.protocol, "https:", "La vista previa debe usar HTTPS.");
  assert.equal(url.port, "", "Puerto inesperado en la vista previa.");
  const [deployment, ...suffix] = url.hostname.split(".");
  assert.match(deployment, /^[0-9a-f]{8}$/, "Se requiere la URL inmutable del despliegue de Pages.");
  const projectHost = env.CLOUDFLARE_PAGES_HOST ?? project + ".pages.dev";
  assert.match(projectHost, /^[a-z0-9-]+\.pages\.dev$/);
  assert.equal(suffix.join("."), projectHost, "La vista previa no pertenece al proyecto configurado.");
  return url.origin;
}

function checkIndexing(response, preview, url) {
  const directive = response.headers.get("x-robots-tag");
  if (preview) {
    assert.match(directive ?? "", /(?:^|,)\s*noindex\s*(?:,|$)/i, "Falta X-Robots-Tag: noindex en " + url);
  } else {
    assert.equal(directive, null, "X-Robots-Tag inesperado en " + url);
  }
}

// Only one intermediate HTTPS www hop is allowed. Validate Location before requesting it.
async function checkVariant(origin, target, request) {
  let url = new URL(target, origin);
  const final = new URL(target, production);
  for (let hops = 0; url.href !== final.href; hops++) {
    assert.ok(hops < 2, "Demasiadas redirecciones desde " + origin);
    const response = await request(url);
    await response.body?.cancel();
    assert.ok([301, 308].includes(response.status), "Se esperaba una redirección permanente en " + url);
    const location = response.headers.get("location");
    assert.ok(location, "Redirección sin Location en " + url);
    const next = new URL(location, url);
    const wwwUpgrade = url.protocol === "http:" && url.hostname === "www.alternadorescr.com" &&
      next.href === new URL(target, httpsWww).href;
    assert.ok(next.href === final.href || wwwUpgrade, "Destino no autorizado o pérdida de ruta/consulta en " + url);
    url = next;
  }
  const response = await request(url);
  await response.body?.cancel();
  assert.equal(response.status, 200, "La dirección canónica debe responder 200 en " + url);
  checkIndexing(response, false, url);
}

export async function checkDomain(preview, env = process.env, fetcher = fetch) {
  const origin = preview ? deploymentOrigin(env) : production;
  async function request(url) {
    try {
      return await fetcher(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15000) });
    } catch (error) {
      throw new Error("No se pudo consultar " + url.href + " (" + (error.cause?.code ?? error.message) + ").", { cause: error });
    }
  }

  async function read(path) {
    const url = new URL(path, origin);
    const response = await request(url);
    assert.equal(response.status, 200, url.href + " devolvió HTTP " + response.status);
    checkIndexing(response, preview, url);
    return response.text();
  }

  if (!preview) {
    for (const target of ["/", "/es/?referencia=consulta&idioma=es"]) {
      await Promise.all(productionOrigins.map((start) => checkVariant(start, target, request)));
    }
  }

  for (const [locale, language] of Object.entries(languages)) {
    const html = await read("/" + locale + "/");
    assert.equal(html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1], language, "Idioma incorrecto en /" + locale + "/.");
  }
  const missing = await request(new URL("/pagina-de-verificacion-inexistente-rs/", origin));
  await missing.body?.cancel();
  assert.equal(missing.status, 404, "Una ruta inexistente debe devolver HTTP 404.");

  if (preview) return;
  const robots = await read("/robots.txt");
  const sitemaps = Array.from(robots.matchAll(/^\s*sitemap:\s*(\S+)\s*$/gim), (match) => match[1]);
  assert.deepEqual(sitemaps, [production + "/sitemap.xml"], "robots.txt debe referenciar el sitemap oficial.");
  const xml = await read("/sitemap.xml");
  const locations = Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi), (match) => match[1]);
  for (const locale of Object.keys(languages)) {
    assert.ok(locations.includes(production + "/" + locale + "/"), "El sitemap no incluye la portada /" + locale + "/.");
  }
  const alternates = Array.from(xml.matchAll(/<xhtml:link\b[^>]*\bhref=["']([^"']+)["']/gi), (match) => match[1]);
  for (const link of [...locations, ...alternates]) {
    assert.equal(new URL(link).origin, production, "El sitemap incluye una URL fuera del origen oficial.");
  }
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(args.every(arg => ["--preview", "--wait"].includes(arg)), "Uso: node scripts/check-domain.mjs [--preview] [--wait]");
  const preview = args.includes("--preview");
  const attempts = args.includes("--wait") ? 25 : 1;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await checkDomain(preview);
      break;
    } catch (error) {
      // Fresh Pages hostnames can resolve before their edge certificates are serving.
      const code = error.cause?.cause?.code;
      const provisioning = ["ENOTFOUND", "EAI_AGAIN", "ECONNRESET", "ERR_SSL_SSLV3_ALERT_HANDSHAKE_FAILURE", "ERR_TLS_CERT_ALTNAME_INVALID"].includes(code);
      if (!provisioning || attempt === attempts) throw error;
      console.log("Esperando que el proveedor complete DNS y TLS (" + code + ").");
      await setTimeout(12000);
    }
  }
  console.log(preview ? "Vista previa de Pages, idiomas, noindex y 404 verificados." :
    "Dominio, HTTPS, redirecciones, idiomas, indexación, sitemap y 404 verificados.");
}

if (basename(process.argv[1] ?? "") === "check-domain.mjs") {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
