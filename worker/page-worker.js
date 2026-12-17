// page-worker.js — serves the weather-calendar generator page at weather.0515364.xyz
// GitHub Pages custom-domain DNS check / HTTPS cert is stuck, so this Worker
// terminates HTTPS at Cloudflare and proxies the static files from the repo's
// raw URLs. Route: weather.0515364.xyz/* (DNS record must be proxied).
const FILES = {
  "/": {
    url: "https://raw.githubusercontent.com/bb1026/weather-calendar/main/index.html",
    type: "text/html; charset=utf-8",
  },
  "/index.html": {
    url: "https://raw.githubusercontent.com/bb1026/weather-calendar/main/index.html",
    type: "text/html; charset=utf-8",
  },
  "/data/china.js": {
    url: "https://raw.githubusercontent.com/bb1026/weather-calendar/main/data/china.js",
    type: "application/javascript; charset=utf-8",
  },
  "/weather.ics": {
    url: "https://raw.githubusercontent.com/bb1026/weather-calendar/main/weather.ics",
    type: "text/calendar; charset=utf-8",
  },
};

function textResponse(body, status) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export default {
  async fetch(request) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return textResponse("Method Not Allowed", 405);
    }
    const url = new URL(request.url);
    const file = FILES[url.pathname];
    if (!file) {
      return textResponse("Not Found: " + url.pathname, 404);
    }
    let upstream;
    try {
      // cf options are Cloudflare-only; Node's fetch ignores unknown fields,
      // but strip them if the runtime rejects them.
      try {
        upstream = await fetch(file.url, {
          headers: { "User-Agent": "weather.0515364.xyz page-worker" },
          cf: { cacheTtl: 300, cacheEverything: true },
        });
      } catch (e) {
        if (e && /cf|option/i.test(String(e.message || e))) {
          upstream = await fetch(file.url, {
            headers: { "User-Agent": "weather.0515364.xyz page-worker" },
          });
        } else {
          throw e;
        }
      }
    } catch (e) {
      return textResponse("Bad Gateway: upstream fetch failed (" + (e.message || e) + ")", 502);
    }
    if (!upstream.ok) {
      return textResponse("Bad Gateway: upstream returned " + upstream.status + " for " + file.url, 502);
    }
    const body = request.method === "HEAD" ? null : await upstream.text();
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": file.type,
        "Cache-Control": "public, max-age=300",
      },
    });
  },
};
