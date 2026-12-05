"""
Local development server for Brand Jam Jar + Real URL Brand Analyzer.
Serves static files plus:
  - GET  /api/analyze?url=...  (fetches real live webpage HTML & extracts signals)
  - POST /api/track            (records telemetry locally without 501 errors)
"""
import html as html_lib
import ipaddress
import json
import os
import re
import socket
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "4173"))


def decode_clean(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text or "")
    text = html_lib.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def is_public_host(hostname: str) -> tuple[bool, str]:
    host = (hostname or "").lower().strip()
    if not host or host == "localhost" or host.endswith(".local"):
        return False, "Private or local network URLs cannot be scanned."
    try:
        ip_str = socket.gethostbyname(host)
        ip_obj = ipaddress.ip_address(ip_str)
        if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
            return False, "Target resolves to a private network address."
        return True, ""
    except socket.gaierror:
        return False, f'Could not resolve domain "{host}". Check the spelling.'


def extract_page_signals(raw_html: str, final_url: str, status_code: int, load_ms: int) -> dict:
    title_m = re.search(r"<title[^>]*>([\s\S]*?)</title>", raw_html, re.I)
    desc_m = re.search(
        r'<meta[^>]*name=["\']description["\'][^>]*content=["\']([\s\S]*?)["\']', raw_html, re.I
    ) or re.search(
        r'<meta[^>]*content=["\']([\s\S]*?)["\'][^>]*name=["\']description["\']', raw_html, re.I
    )
    og_title_m = re.search(
        r'<meta[^>]*property=["\']og:title["\'][^>]*content=["\']([\s\S]*?)["\']', raw_html, re.I
    )
    og_img_m = re.search(
        r'<meta[^>]*property=["\']og:image["\'][^>]*content=["\']([\s\S]*?)["\']', raw_html, re.I
    ) or re.search(
        r'<meta[^>]*content=["\']([\s\S]*?)["\'][^>]*property=["\']og:image["\']', raw_html, re.I
    )
    viewport_m = re.search(r'<meta[^>]*name=["\']viewport["\'][^>]*>', raw_html, re.I)

    h1s = [decode_clean(m) for m in re.findall(r"<h1[^>]*>([\s\S]*?)</h1>", raw_html, re.I)]
    h1s = [h for h in h1s if h][:3]

    h2s = [decode_clean(m) for m in re.findall(r"<h2[^>]*>([\s\S]*?)</h2>", raw_html, re.I)]
    h2s = [h for h in h2s if h][:5]

    ctas = []
    for m in re.findall(r"<(?:a|button)[^>]*>([\s\S]*?)</(?:a|button)>", raw_html, re.I):
        t = decode_clean(m)
        if 2 <= len(t) <= 36:
            ctas.append(t)
    ctas = ctas[:18]

    cleaned = re.sub(r"<(script|style|noscript)[^>]*>[\s\S]*?</\1>", " ", raw_html, flags=re.I)
    visible_text = decode_clean(cleaned)[:14000]

    return {
        "ok": True,
        "finalUrl": final_url,
        "statusCode": status_code,
        "loadMs": load_ms,
        "htmlSizeKb": round(len(raw_html.encode("utf-8", errors="ignore")) / 1024),
        "title": decode_clean(title_m.group(1)) if title_m else "",
        "ogTitle": decode_clean(og_title_m.group(1)) if og_title_m else "",
        "description": decode_clean(desc_m.group(1)) if desc_m else "",
        "hasOgImage": bool(og_img_m and og_img_m.group(1).strip()),
        "hasMobileViewport": bool(viewport_m),
        "h1s": h1s,
        "h2s": h2s,
        "ctas": ctas,
        "visibleText": visible_text,
    }


class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_json(self, code: int, payload: dict):
        data = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        parsed_req = urllib.parse.urlparse(self.path)
        if parsed_req.path == "/api/analyze":
            qs = urllib.parse.parse_qs(parsed_req.query)
            raw_url = (qs.get("url") or [""])[0].strip()
            if not raw_url:
                return self.send_json(400, {"ok": False, "error": "Please enter a website URL."})
            target = raw_url if raw_url.startswith(("http://", "https://")) else f"https://{raw_url}"
            u = urllib.parse.urlparse(target)
            if u.scheme not in ("http", "https") or not u.hostname:
                return self.send_json(400, {"ok": False, "error": "Invalid URL. Example: https://jammie.ai"})

            ok_host, err_msg = is_public_host(u.hostname)
            if not ok_host:
                return self.send_json(400, {"ok": False, "error": err_msg})

            t0 = time.time()
            try:
                req = urllib.request.Request(
                    target,
                    headers={
                        "User-Agent": "JammieBrandAudit/1.0 (+https://jammie.ai)",
                        "Accept": "text/html,application/xhtml+xml",
                    },
                )
                with urllib.request.urlopen(req, timeout=8.5) as resp:
                    load_ms = int((time.time() - t0) * 1000)
                    ctype = resp.headers.get("Content-Type", "")
                    if "html" not in ctype.lower():
                        return self.send_json(
                            422,
                            {"ok": False, "error": f"URL returned {ctype or 'non-HTML'} instead of a webpage."},
                        )
                    raw_html = resp.read(600_000).decode("utf-8", errors="ignore")
                    return self.send_json(200, extract_page_signals(raw_html, resp.geturl(), resp.status, load_ms))
            except urllib.error.HTTPError as e:
                return self.send_json(
                    200,
                    {
                        "ok": False,
                        "blocked": True,
                        "statusCode": e.code,
                        "error": f"Site returned HTTP {e.code} (bot protection or firewall). Paste your headline below to analyze it directly.",
                    },
                )
            except Exception as e:
                return self.send_json(
                    200,
                    {
                        "ok": False,
                        "blocked": True,
                        "error": f"Could not fetch {u.hostname}: {e}",
                    },
                )

        return super().do_GET()

    def do_POST(self):
        parsed_req = urllib.parse.urlparse(self.path)
        if parsed_req.path == "/api/track":
            length = int(self.headers.get("Content-Length", "0") or "0")
            if length > 0:
                _ = self.rfile.read(min(length, 8192))
            return self.send_json(200, {"ok": True})
        return self.send_json(404, {"ok": False})


class DualStackServer(ThreadingHTTPServer):
    address_family = socket.AF_INET6

    def server_bind(self):
        self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        super().server_bind()


if __name__ == "__main__":
    server = DualStackServer(("::", PORT), AppHandler)
    print(f"Serving Brand Jam Jar + URL Analyzer on http://[::]:{PORT}")
    server.serve_forever()
