from pathlib import Path
import re,base64,mimetypes
d=Path('dist')
s=(d/'index.html').read_text()
js=next(d.glob('assets/*.js')).read_text()
css=next(d.glob('assets/*.css')).read_text()
css=re.sub(r'^@import "[^"]*";','',css)
assert not css.startswith('@import')
for f in d.rglob('*'):
 if f.suffix in ('.jpg','.svg','.png','.woff2','.mp3'):
  path='/'+str(f.relative_to(d))
  data='data:'+mimetypes.guess_type(f)[0]+';base64,'+base64.b64encode(f.read_bytes()).decode()
  js=js.replace(path,data)
  css=css.replace(path,data)
s=re.sub('<script type="module".*?</script>',lambda m:'<script type="module">'+js.replace('</script','<\\/script')+'</script>',s)
s=re.sub('<link rel="stylesheet".*?>',lambda m:'<style>'+css+'</style>',s)
Path('../Son-Thuy-Hue.html').write_text(s)
print(set(re.findall('/assets/[A-Za-z0-9_/.]+',s)))
