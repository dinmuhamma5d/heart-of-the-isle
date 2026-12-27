"""Run after every change of index.html:  python3 tools/secure.py
Lists the inline scripts of the page by fingerprint. The browser then refuses any other script."""
import base64, hashlib, pathlib, re
p = pathlib.Path(__file__).parent.parent / "index.html"
s = p.read_text(encoding="utf-8")
hashes = " ".join("'sha256-" + base64.b64encode(hashlib.sha256(b.encode()).digest()).decode() + "'"
                  for b in re.findall(r"<script[^>]*>(.*?)</script>", s, re.S))
policy = "; ".join([
    "default-src 'none'",
    f"script-src 'self' 'wasm-unsafe-eval' {hashes}",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src data: blob:",
    "connect-src 'self'",
    "worker-src blob:",
    "base-uri 'none'",
    "form-action 'none'"])
s, n = re.subn(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]*', lambda m: m.group(1) + policy, s)
assert n == 1, "policy tag not found"
p.write_text(s, encoding="utf-8")
print("policy updated:", len(hashes.split()), "scripts")
