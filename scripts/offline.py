"""Package the production build as a single file without a runtime server."""
import base64
import json
import mimetypes
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
version = json.loads((root / 'package.json').read_text(encoding='utf8'))['version']
html = (dist / 'index.html').read_text(encoding='utf8')
script, = (dist / 'assets').glob('*.js')
style, = (dist / 'assets').glob('*.css')
js, css = (p.read_text(encoding='utf8') for p in (script, style))
for f in sorted(dist.rglob('*')):
    if f.suffix not in ('.jpg', '.svg', '.png', '.woff2', '.mp3'):
        continue
    path = '/' + f.relative_to(dist).as_posix()
    if path not in js and path not in css:
        continue
    mime = {'.woff2':'font/woff2','.mp3':'audio/mpeg'}.get(f.suffix) or mimetypes.guess_type(f.name)[0]
    data = 'data:' + mime + ';base64,' + base64.b64encode(f.read_bytes()).decode()
    js, css = js.replace(path, data), css.replace(path, data)

js = js.replace('</script', '<\\/script')
html, n = re.subn('<script type="module".*?</script>', lambda m: '<script type="module">'+js+'</script>', html)
assert n == 1
html, n = re.subn('<link rel="stylesheet".*?>', lambda m: '<style>'+css+'</style>', html)
assert n == 1
missing = set(re.findall(r'/(?:assets|audio|fonts)/[\w.\-/]+', html))
assert not missing, missing
assert 'data:audio/mpeg;base64,' in html and '@import "' not in css
out = root.parent / f'Son-Thuy-Hoi-Lang-v{version}.html'
out.write_text(html, encoding='utf8')
print(out, out.stat().st_size, 'bytes')
