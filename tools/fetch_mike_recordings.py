"""Download only Mike v2's source recordings; never store or commit them in git.
Kenney assets: python3 tools/fetch_libs.py kenney
Sonniss assets: python3 tools/fetch_mike_recordings.py
License: https://sonniss.com/gdc-bundle-license/ — synchronization in this project.
"""
import concurrent.futures,pathlib,subprocess,urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]
DEST=ROOT/'libs/sonniss';DEST.mkdir(parents=True,exist_ok=True)
SELECTED={'wh_fast','wh_swish','wh_stick','pap_turn','pap_light','pap_flip','cam_minolta','cam_shutter','drip','splash_drop'}
jobs=[]
for line in (ROOT/'tools/libs/sonniss.txt').read_text().splitlines():
 if not line.strip() or line.startswith('#'):continue
 alias,year,source=[s.strip() for s in line.split('|',2)]
 if alias in SELECTED:jobs.append((alias,f'https://archive.org/download/sonniss-gdc-{year}-game-audio-bundle-normalized/'+urllib.parse.quote(source)))
def fetch(job):
 alias,url=job;out=DEST/(alias+'.wav')
 if out.exists() and out.stat().st_size>1000:return alias+' cached'
 r=subprocess.run(['curl','-L','-s','--fail','--max-time','45','--retry','1','-o',str(out),url],capture_output=True)
 if r.returncode or not out.exists() or out.stat().st_size<1000:raise RuntimeError('Download failed: '+alias)
 return alias+' ready'
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for result in pool.map(fetch,jobs):print(result,flush=True)
