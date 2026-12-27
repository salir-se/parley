import json,wave,numpy as np,subprocess
from pathlib import Path
lines=json.load(open('story.json'))
rate=48000
def read(n):
 with wave.open(n+'.wav') as f:
  assert f.getframerate()==rate
  return np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)/32768
g=read('George0');m=read('Maya0')
def write(name,a):
 with wave.open(name+'.wav','wb') as f:
  f.setparams((1,2,rate,0,'NONE','NONE'));f.writeframes((np.clip(a,-1,.999)*32767).astype('<i2').tobytes())
starts=[0,4.46,7.41,18.05,0,21.21,25.39,29.36,30.65,33.13,36.98,39.29,42.03,49.46,52.60,55.09,60.9,67.51,72.62,74.12,76.26,82,3.06,83.37,85.79,90.06,9.88,95.44,99,106.15,109.02,111.35,122.75,129.06,131.10,134.64,137.99]
ends=[3.86,6.79,17.47,20.60,2.63,24.96,28.75,30.07,32.37,36.36,38.62,41.57,48.87,52.04,54.54,60.38,66.95,72.01,73.66,75.77,81.25,82.85,9.48,85.31,89.50,94.74,11.98,98.33,105.63,108.38,110.95,122.15,128.49,130.39,134.16,137.49,142.64]
gap=[1.0,1.05,.72,.68,.56,.67,.78,.85,.96,1.92,.88,1.4,.46,1.12,.52,.67,.58,.68,.58,.73,.65,.76,1.04,.98,.58,1.07,.82,.82,1.18,.87,1.06,.5,1.11,1.42,1.34,.61,1.0]
# Within-scene cuts follow pauses in the two actual performances
split={0:[(2.27,8)],2:[(11.0,10),(12.64,14),(14.79,20)],5:[(23.23,6)],6:[(26.87,4)],9:[(34.85,5)],12:[(45.44,9)],15:[(57.6,8)],16:[(62.3,5),(63.84,8),(65.5,11)],17:[(69.09,6)],20:[(79.48,11)],22:[(5.03,2),(7.22,8)],24:[(87.55,5)],25:[(92.96,8)],27:[(96.59,4)],28:[(101.87,7),(103.55,13)],31:[(112.49,2),(114.86,6),(117.65,12),(119.75,18)],32:[(125.43,6)],34:[(131.96,1)],36:[(140.38,6)]}
arr=np.zeros(190*rate);c=0;ed=[];caps=[]
for i,(a,b,ln) in enumerate(zip(starts,ends,lines)):
 female=ln.startswith('@');source=m if female else g
 w=ln.strip('@').split()
 if i in split:print(i,' | '.join(' '.join(w[j:k]) for j,k in zip([0]+[v for u,v in split[i]],[v for u,v in split[i]]+[len(w)])))
 st=round(c+gap[i],3);c=round(st+b-a,3)
 pre=min(.105,a);sec=source[round((a-pre)*rate):round((b+.11)*rate)].copy()
 ramp=np.linspace(0,1,480);sec[:480]*=ramp;sec[-480:]*=ramp[::-1]
 j=round((st-pre)*rate);arr[j:j+len(sec)]=sec*(.83 if female else 1)
 ed.append(dict(start=st,end=c,id=i,who='Maya' if female else 'George',text=ln.strip('@')))
 cuts=[(a,0)]+split.get(i,[])+[(b,len(w))]
 for (p,l),(q,r) in zip(cuts,cuts[1:]):
  phrase=' '.join(w[l:r]);caps.append([round(st+p-a,3),round(st+q-a,3),phrase,female])
print('duration',c)
alt=read('George1');arr[round(162.6*rate):]=0;arr[round(162.66*rate):round(162.66*rate)+len(alt[round(135.5*rate):])]=alt[round(135.5*rate):];ed[-1]['end']=167.26;ed[-1]['source']='George1.mp3, 135.5s to end'
write('dialogue',arr[:171*rate])
Path('ed.json').write_text(json.dumps(ed,indent=2))
Path('caps.json').write_text(json.dumps(caps,indent=1))
def stamp(t):
 x=round(t*1000);return '00:%02d:%02d,%03d'%(x//60000,x//1000%60,x%1000)
for i,row in enumerate(caps):
 row[1]=min(row[1]+.28,caps[i+1][0]-.02 if i+1<len(caps) else 169)
 row[2]=row[2].replace('Parley dot Salir dot one','parley.salir.one').replace('What If.','What If?')
 if row[2].endswith('different business conversations'):pass
Path('caps.json').write_text(json.dumps(caps))
import textwrap
Path('Parley-The-Question.srt').write_text(''.join(f'{i+1}\n{stamp(a)} --> {stamp(b)}\n'+textwrap.fill(('Maya: ' if f else '')+s,42)+'\n\n'for i,(a,b,s,f) in enumerate(caps)))
