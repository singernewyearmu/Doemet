from pathlib import Path
import html,json,base64,mimetypes
SRC=Path(__file__).resolve().parent
ROOT=SRC.parent
def build():
 shell=(SRC/'app/fragment.html').read_text(encoding='utf-8')
 fragment=shell.replace('__DOEMET_STYLE__','<style>'+ (SRC/'app/app.css').read_text(encoding='utf-8')+'</style>').replace('__DOEMET_SCRIPT__','<script>'+ (SRC/'app/app.js').read_text(encoding='utf-8')+'</script>')
 host=(SRC/'app/runtime-host.html').read_text(encoding='utf-8').replace('__DOEMET_FRAGMENT__',html.escape(fragment,quote=True))
 gallery=(SRC/'app/boards.html').read_text(encoding='utf-8').replace('__DOEMET_APP_JSON__',json.dumps(host,ensure_ascii=False).replace('</','<\/'))
 (SRC/'Doemet.html').write_text(host,encoding='utf-8')
 (SRC/'画板.html').write_text(gallery,encoding='utf-8')
 manifest=json.loads((ROOT/'素材/manifest.json').read_text(encoding='utf-8'))
 for entry in manifest['assets']:
  asset=ROOT/'素材'/entry['file']
  ref='../素材/'+entry['file']
  if ref in gallery:
   mime=entry['mime']
   gallery=gallery.replace(ref,'data:'+mime+';base64,'+base64.b64encode(asset.read_bytes()).decode())
 (ROOT/'standalone/Doemet.html').write_text(gallery,encoding='utf-8')
 print('Built src/Doemet.html, src/画板.html and standalone/Doemet.html')
if __name__=='__main__':build()
