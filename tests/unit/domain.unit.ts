import { expect, test } from "@playwright/test";
import { checkDomain } from "../../scripts/check-domain.mjs";

const production = "https://alternadorescr.com";
const previewEnv = {
  ...process.env,
  CLOUDFLARE_PAGES_PROJECT: "taller-rs",
  PREVIEW_URL: "https://abc123ef.taller-rs.pages.dev/",
};

function serve(url: URL, preview = false) {
  if (url.protocol !== "https:" || url.hostname.startsWith("www.")) {
    const next = new URL(url);
    if (next.protocol === "http:") next.protocol = "https:";
    else next.hostname = "alternadorescr.com";
    return new Response(null, { status: 308, headers: { Location: next.href } });
  }
  if (url.pathname.includes("inexistente")) return new Response(null, { status: 404 });
  const headers = preview ? { "X-Robots-Tag": "noindex" } : undefined;
  if (url.pathname === "/robots.txt") return new Response("Sitemap: " + production + "/sitemap.xml\n");
  if (url.pathname === "/sitemap.xml") return new Response(
    "<urlset><url><loc>" + production + "/es/</loc></url><url><loc>" + production + "/en/</loc></url></urlset>",
  );
  return new Response('<html lang="' + (url.pathname === "/en/" ? "en-US" : "es-CR") + '"></html>', { headers });
}

test("comprueba HTTP/HTTPS, raíz y www, incluida la redirección en dos pasos", async () => {
  const calls: URL[] = [];
  await checkDomain(false, process.env, async (input, options) => {
    const url = new URL(String(input));
    calls.push(url);
    expect(options?.redirect).toBe("manual");
    return serve(url);
  });
  const origins = calls.filter((url) => url.search).map((url) => url.origin);
  expect(new Set(origins)).toEqual(new Set([production, "http://alternadorescr.com", "http://www.alternadorescr.com", "https://www.alternadorescr.com"]));
});

test("aborta si la redirección es temporal, pierde la consulta o apunta a otro dominio", async () => {
  for (const [status, location] of [[302, production], [301, production], [308, "https://example.org"]] as const) {
    await expect(checkDomain(false, process.env, async (input) => {
      const url = new URL(String(input));
      expect(url.hostname).toMatch(/^(www\.)?alternadorescr\.com$/);
      if (url.hostname.startsWith("www.") && url.search) {
        return new Response(null, { status, headers: { Location: location + (status === 302 ? url.pathname + url.search : url.pathname) } });
      }
      return serve(url);
    })).rejects.toThrow();
  }
});

test("rechaza noindex en producción, la falta de 404 y sitemaps de otro dominio", async () => {
  for (const broken of ["index", "not-found", "robots", "sitemap"]) {
    await expect(checkDomain(false, process.env, async (input) => {
      const url = new URL(String(input));
      const result = serve(url);
      if (broken === "index" && url.pathname === "/en/") result.headers.set("x-robots-tag", "noindex");
      if (broken === "not-found" && result.status === 404) return new Response("Página de inicio");
      if (broken === "robots" && url.pathname === "/robots.txt") return new Response("Sitemap: https://example.org/sitemap.xml");
      if (broken === "sitemap" && url.pathname === "/sitemap.xml") {
        return new Response((await result.text()).replace("</urlset>", '<xhtml:link href="https://example.org/en/" /></urlset>'));
      }
      return result;
    })).rejects.toThrow();
  }
});

test("la vista previa comprueba noindex y ambos idiomas exclusivamente en la URL del proyecto", async () => {
  const paths = new Set<string>();
  await checkDomain(true, previewEnv, async (input) => {
    const url = new URL(String(input));
    expect(url.origin).toBe(new URL(previewEnv.PREVIEW_URL).origin);
    paths.add(url.pathname);
    return serve(url, true);
  });
  expect(paths).toContain("/es/");
  expect(paths).toContain("/en/");

  for (const broken of ["noindex", "idioma"]) {
    await expect(checkDomain(true, previewEnv, async (input) => {
      const url = new URL(String(input));
      if (broken === "idioma" && url.pathname === "/en/") return serve(new URL("/es/", url), true);
      return serve(url, broken !== "noindex");
    })).rejects.toThrow();
  }
  for (const untrusted of ["http://abc123ef.taller-rs.pages.dev", "https://abc123ef.otra.pages.dev",
    "https://preview.taller-rs.pages.dev", "https://abc123ef.taller-rs.pages.dev.example.org",
    "https://usuario@abc123ef.taller-rs.pages.dev", "https://abc123ef.taller-rs.pages.dev:8000"]) {
    let attempted = false;
    await expect(checkDomain(true, { ...previewEnv, PREVIEW_URL: untrusted }, async () => {
      attempted = true;
      return new Response();
    })).rejects.toThrow();
    expect(attempted).toBe(false);
  }
});
