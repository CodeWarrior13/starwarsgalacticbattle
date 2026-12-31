from PIL import Image
import os,shutil,subprocess
O='np3/img/'
def w(s,d,W,q=82):
    im=Image.open(s).convert('RGB')
    if im.width>W: im=im.resize((W,round(im.height*W/im.width)),Image.LANCZOS)
    im.save(O+d+'.webp',quality=q,method=6)
for f in os.listdir('cap'):
    if f[:2]=='a_' and f!='a_.png': w('cap/'+f,f[:-4],640)
    if f[:2]=='p_': w('cap/'+f,f[:-4],880)
for t,W in(('pc',1500),('ph',780)):
    for n in ['sq_ground','sq_fleet','cal','calsq']: w(f'cap/{t}_{n}.png',f'{t}_{n}',W)
    a=Image.open(f'cap/l3_{t}_recap.png').convert('RGB'); a=a.crop((60,0,a.width-60,a.height)) if t=='pc' else a; a.save('cap/_r.png'); w('cap/_r.png',f'{t}_recap',W)
    shutil.copy(f'np/img/{t}_sq_old.webp',O)
shutil.copy('../sug/img/rank.webp',O+'s_rank.webp')
def post(src,dst,t): subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(t),'-i',src,'-frames:v','1','-q:v','3',dst])
T={'jango':4.9,'krell':1,'malak':1,'ninth':1,'plagueis':1,'yaddle':1,'212':3,'4d':1,'501':3,'asn':1,'captive':1,'forge':1,'hammer':3,'huyang':1,'probe':3,'remote':3,'sun':1,'zam':1}
for k,t in T.items(): shutil.copy(f'rec3/rb_{k}.mp4',f'np3/vid/x_{k}.mp4'); post(f'rec3/rb_{k}.mp4',f'np3/vid/x_{k}.jpg',t)
shutil.copy('rec3/watch.mp4','np3/vid/watch.mp4'); post('rec3/watch.mp4','np3/vid/watch.jpg',12)
for b in ['jango','ninth','krell','malak','yaddle','plagueis']:
    shutil.copy(f'rec/rb_{b}.mp4',f'np3/vid/{b}.mp4'); post(f'rec/rb_{b}.mp4',f'np3/vid/{b}.jpg',3); shutil.copy(f'out/audio/boss28/{b}.mp3','np3/audio/')
