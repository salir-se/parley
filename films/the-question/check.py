import subprocess as sp,numpy as np,hashlib,json,re
from pathlib import Path
src='Parley-The-Question.mp4'
def capture(*cmd):return sp.check_output(cmd)
probe=json.loads(capture('ffprobe','-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration,r_frame_rate,channels','-of','json',src))
vid=probe['streams'][0]
assert (vid['width'],vid['height'],vid['r_frame_rate'])==(1920,1080,'24/1')
assert int(vid['nb_frames'])==4104
thumb=capture('ffmpeg','-v','error','-i',src,'-vf','scale=128:72:flags=area,format=gray','-f','rawvideo','-')
frames=np.frombuffer(thumb,np.uint8).reshape(-1,72,128)
assert len(frames)==4104
dev=np.array([v.std() for v in frames])
flat=np.where(dev[24:-48]<9)[0]+24
sound=np.frombuffer(capture('ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'),np.int16)
master=np.frombuffer(capture('ffmpeg','-v','error','-i','mix.wav','-ac','1','-ar','16000','-f','s16le','-'),np.int16)
x=master.astype(float);y=sound[:len(x)].astype(float);corr=float(x@y/np.sqrt((x@x)*(y@y)))
caps=json.load(open('caps.json'))
assert all(0<=a<b<=171 and (i==0 or a>=caps[i-1][1])for i,(a,b,st,f) in enumerate(caps))
scenes=json.loads('['+re.search(r'let scene=\[(.*?)\]',Path('film.html').read_text()).group(1)+']')
fid=sorted(set([max(0,int(t*24)-1) for t in scenes]+[min(4103,int(t*24)+1) for t in scenes]))
sel="select='"+'+'.join('eq(n,%s)'%f for f in fid)+"',scale=152:86,tile=8x12:padding=2"
sp.run(['ffmpeg','-v','error','-y','-i',src,'-vf',sel,'-frames:v','1','bounds.jpg'],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',src,'-vf','fps=1/3,scale=180:102,tile=6x10:padding=1','-frames:v','1','sampled.jpg'],check=True)
probe.update(sha256=hashlib.sha256(Path(src).read_bytes()).hexdigest(),frames=len(frames),unexpected_flat=flat.tolist(),audio_correlation=corr,captions=len(caps),shots=len(scenes)-1)
Path('checks.json').write_text(json.dumps(probe,indent=2));print(probe)
