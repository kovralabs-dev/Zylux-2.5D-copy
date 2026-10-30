"""Acquire the exact public, CC0 recordings listed in the production manifest."""
from pathlib import Path
import subprocess,json,urllib.request
ROOT=Path(__file__).resolve().parents[1]
VSCO_COMMIT='6dd651d55dde97fd4028699be9d4481f26917891'
dest=ROOT/'assets/sfx';dest.mkdir(parents=True,exist_ok=True)
manifest=json.loads((ROOT/'src/videos/island-ship/data/foley-sources.json').read_text())
for name,record in manifest.items():
 p=dest/f'{name}.mp3'
 if not p.exists():
  req=urllib.request.Request(record['preview'],headers={'User-Agent':'Zylux audio asset setup'})
  with urllib.request.urlopen(req,timeout=60) as r:p.write_bytes(r.read())
  print('Downloaded',name)
repo=ROOT/'libs/vsco';repo.parent.mkdir(parents=True,exist_ok=True)
if not (repo/'.git').exists():
 subprocess.run(['git','clone','--depth','1','--filter=blob:none','--no-checkout','--branch','SFZ','https://github.com/sgossner/VSCO-2-CE.git',str(repo)],check=True)
 subprocess.run(['git','-C',str(repo),'fetch','--depth','1','origin',VSCO_COMMIT],check=True)
 subprocess.run(['git','-C',str(repo),'sparse-checkout','set','--no-cone','Marimba.sfz','SViolinPizz.sfz','CelloEnsPizz.sfz','LICENSE','/Percussion/Marimba/','/Strings/Solo Violin/Pizz/','/Strings/Cello Section/pizzT/'],check=True)
 subprocess.run(['git','-C',str(repo),'checkout',VSCO_COMMIT],check=True)
head=subprocess.check_output(['git','-C',str(repo),'rev-parse','HEAD'],text=True).strip()
if head!=VSCO_COMMIT:raise RuntimeError('VSCO checkout differs from the delivered score; preserve existing work and select the pinned version explicitly.')
print('Audio sources ready; copy original narration from the supplied CapCut package.')
