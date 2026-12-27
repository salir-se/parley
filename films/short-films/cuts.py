from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess as sp,os,base64,json,sys
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
pg=b.new_page()
pg.route('**/*',lambda r:r.fulfill(path=Path(r.request.url).name))
pg.goto('https://local.test/variants.html');pg.evaluate('init')
for k in ['two','three','four']:
 data=pg.evaluate('setup',k); qc='check' in sys.argv
 if not qc:proc=sp.Popen(f'ffmpeg -v error -y -f mjpeg -framerate 24 -i - -i {k}mix.wav -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -threads 6 -c:a aac -b:a 192k -movflags +faststart {k}.mp4'.split(),stdin=sp.PIPE)
 n=24*data['duration']
 key={0,n}|{round((s[0]-.12)*24+.5)for s in data['scenes']}|{int(t*24+.999)for s in data['sub']for t in [s[0],s[3]]}|set(range(n-16,n))
 for i,v in enumerate(data['scenes']):
  if i in {'two':[5,6,7,8,12,22,23,27],'three':[8,9,10,11,12,13,28],'four':[16]}[k]:
   h=int((v[0]-.12)*24)+1;key.update(range(h,h+15))
  if (k,i) in [('two',13),('two',18),('two',20),('three',14),('four',16)]:
   for x in [2,2.1,2.5,2.8,3.5,3.8,5.4,5.6]:key.add(round((v[0]+x)*24+.5))
 if k=='two':key.update([552,576,600])
 if k=='three':key.update(range(0,23,2));key.update(range(252,346,4))
 key=sorted(x for x in key if 0<=x<=n)
 if qc:key=[round((s[0]+.37)*24)for s in data['scenes']]+[n]
 for i,(f,g) in enumerate(zip(key,key[1:])):
  a=base64.b64decode(pg.evaluate("t=>{draw(t);return cv.toDataURL('image/jpeg',.955).split(',')[1]}",f/24))
  if qc:Path(f'{k}p{i:02}.jpg').write_bytes(a)
  else:
   for _ in range(g-f):proc.stdin.write(a)
 if not qc:proc.stdin.close();assert proc.wait()==0
 print(k,'complete',flush=True)
b.close()
