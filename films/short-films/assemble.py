import numpy as np,subprocess as sp,json,wave,textwrap,math
from pathlib import Path
R=48000
def audio(f):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',f+'.mp3','-f','f32le','-ac','1','-ar',str(R),'-']),np.float32)
s=json.load(open('new.json'));s['four']=json.load(open('scripts.json'))['coach']
starts={'two':[0,1.72,3.82,7.79,None,10.27,11.55,13.24,14.53,17.96,19.18,20.55,23.01,26.81,36.36,38.46,40.16,41.95,44.36,49.07,None,52.37,55.93,58.05,61.03,63.98,68.85,73.73,76.23,78.47,79.43],'three':[0,1.75,2.91,4.31,5.45,7.32,None,8.36,13.63,15.12,16.25,17.43,18.73,20.63,21.99,28.16,29.45,30.46,31.95,36.92,37.95,39.08,40.13,42.43,None,43.66,44.38,47.69,49.1,53.87,54.89,55.67,57.45],'four':[0,None,5.90,9.69,13.53,15.89,17.74,None,19.14,21.58,None,22.73,25.37,None,26.48,30.97,36.65,45.58,49.25]}
clips={'two':[(0,10,0),(0,3.91,1),(10,18.9,0),(18.9,52.02,0),(3.91,9.74,1),(52.02,82.4,0)],'three':[(0,8.17,0),(9.74,11.08,1),(8.17,43.4,0),(11.08,14.48,1),(43.4,60.24,0)],'four':[(0,5.68,0),(0,1.65,1),(5.68,19,0),(1.65,3.98,1),(19,22.6,0),(3.98,6.82,1),(22.6,26.23,0),(6.82,9.12,1),(26.23,50.8,0)]}
splits={'two':{4:[(5,1.94)],13:[(6,2.46),(16,5.54)],18:[(7,2.29)],20:[(11,3.13)],25:[(8,2.25)],26:[(7,2.43)]},'three':{7:[(4,1.46),(11,3.46)],14:[(9,2.42)],18:[(10,2.68)],28:[(7,2.26)]},'four':{0:[(5,2.94)],2:[(6,1.6)],3:[(7,2.14)],14:[(8,2.7)],15:[(5,2.08)],16:[(13,4.16),(21,6.85)]}}
def time(x):
 x=round(x*1000);return '00:%02d:%02d,%03d'%(x//60000,x//1000%60,x%1000)
for k in s:
 if k=='four':
  ls=s[k].splitlines();bs=json.load(open('scripts.json'))['buyer'].splitlines()
  for ii,pos in enumerate([1,7,10,13]):ls.insert(pos,'@'+bs[ii])
 else:ls=s[k].splitlines()
 assert len(ls)==len(starts[k])
 arr=[audio(k+'0' if k!='four' else 'coach0'),audio('maya0' if k!='four' else 'buyer1')]
 buf=np.zeros(R*110);c=.4;timeline=[];female=iter({'two':[0,4.23],'three':[9.99,11.28],'four':[0,1.8,4.27,6.99]}[k])
 wordstarts=[next(female) if v==None else v for v in starts[k]]
 for j,(a,b,f) in enumerate(clips[k]):
  if j:c+=2.45 if k=='two' and j==3 else .18
  chunk=arr[f][round(a*R):round(b*R)].copy()
  ramp=np.linspace(0,1,160);chunk[:160]*=ramp;chunk[-160:]*=ramp[::-1]
  pos=round(c*R);buf[pos:pos+len(chunk)]=chunk*(.73 if f and k=='three' else .94 if f else 1)
  for i,(l,v) in enumerate(zip(ls,wordstarts)):
   if l.startswith('@')==f and a<=v<b:
    timeline.append([round(c+v-a,3),i,l.strip('@').replace('Parley dot Salir dot one','parley.salir.one'),f])
  c+=b-a
 length=math.ceil(c+2);assert [v[1] for v in timeline]==list(range(len(ls)))
 sub=[]
 for a,i,l,f in timeline:
  parts=[(0,0)]+splits[k].get(i,[]);words=l.split()
  for z,(u,off) in enumerate(parts):sub.append([round(a+off,3),' '.join(words[u:parts[z+1][0] if z+1<len(parts) else None]),f])
 for i,r in enumerate(sub):
  e=sub[i+1][0] if i+1<len(sub) else length-.6
  if r[1]=='Take a second.':e=r[0]+1.25
  r.append(round(e-.04,3))
  if len(r[1])>72 or not r[1]:print('long',r)
 print(k,length,[(r[1],r[0]) for r in timeline])
 Path(k+'.srt').write_text(''.join(f'{i+1}\n{time(a)} --> {time(b)}\n'+textwrap.fill(('“'+l+'”' if f else l),43)+'\n\n'for i,(a,l,f,b)in enumerate(sub)))
 Path(k+'.json').write_text(json.dumps(dict(sub=sub,scenes=timeline,duration=length)))
 with wave.open(k+'.wav','wb')as h:
  h.setparams((1,2,R,0,'NONE','NONE'));h.writeframes((np.clip(buf[:R*length],-1,.999)*32767).astype('<i2').tobytes())
 if __import__("sys").argv[-1]=="text":continue
 bed={'two':'score.wav','three':'quiz.wav','four':'client.wav'}[k]
 sp.run(['ffmpeg','-v','error','-y','-i',k+'.wav','-i',bed,'-filter_complex',f'[0]highpass=f=65,acompressor=threshold=0.1:ratio=2.5:attack=10:release=145,loudnorm=I=-17:TP=-2:LRA=7,aresample=48000,asplit=2[sc][vo];[1]atrim=duration={length},loudnorm=I=-30:TP=-5:LRA=8,aresample=48000,afade=in:d=.6,afade=out:st={length-3}:d=3[bed];[bed][sc]sidechaincompress=threshold=0.04:ratio=2:attack=45:release=560[duck];[duck][vo]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.9:latency=1'.replace('d=.6','d=0.6'),'-ar','48000',k+'mix.wav'],check=True)
