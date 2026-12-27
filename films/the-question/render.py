from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import subprocess as sp,threading,mimetypes,time,os,json
FPS=24
N=FPS*171
start=time.time()
class Serve(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  p=Path(self.path[1:])
  if not p.is_file() or p.parent!=Path('.'):self.send_error(404);return
  b=p.read_bytes()
  self.send_response(200);self.send_header('Content-type',mimetypes.guess_type(str(p))[0] or 'application/octet-stream');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
 def do_POST(self):
  raw=self.rfile.read(int(self.headers['Content-Length']))
  enc.stdin.write(raw)
  self.send_response(204);self.end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Serve)
threading.Thread(target=server.serve_forever,daemon=True).start()
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-background-timer-throttling'])
pg=b.new_page()
pg.goto('http://127.0.0.1:%s/film.html'%server.server_port)
pg.evaluate('init')
enc=sp.Popen('ffmpeg -v error -y -f mjpeg -framerate 24 -i - -i mix.wav -c:v libx264 -preset veryfast -tune film -crf 16 -pix_fmt yuv420p -threads 5 -c:a aac -b:a 224k -movflags +faststart Parley-The-Question.mp4'.split(),stdin=sp.PIPE)
for f in range(0,N,96):
 pg.evaluate("""async ([start,end])=>{
 let parts=[]
 for(let i=start;i<end;i++){
 let t=i/24
 draw(t)
 parts.push(await new Promise(res=>cv.toBlob(res,'image/jpeg',.952)))
 if(parts.length==8||i+1==end){await fetch('/video',{method:'POST',body:new Blob(parts)});parts=[]}
 }
 }""",[f,min(N,f+96)])
 print(f+96,round(time.time()-start,1),flush=True)
enc.stdin.close();assert enc.wait()==0;b.close();server.shutdown()
