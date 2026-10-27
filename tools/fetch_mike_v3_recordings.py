"""Fetch selected production Foley locally; raw Sonniss recordings are never redistributed."""
import concurrent.futures, pathlib, subprocess, urllib.parse
ROOT = pathlib.Path(__file__).resolve().parents[1]
dest = ROOT / 'libs' / 'sonniss'
dest.mkdir(parents=True, exist_ok=True)
chosen = {'wh_slide1','wh_woosh20','wh_craft','pap_grab','pap_shuffle','pap_slide','cam_old','cam_advance','splash_small','slosh','pour','door_open','switch','clock_tick'}
jobs = []
for line in (ROOT / 'tools/libs/sonniss.txt').read_text().splitlines():
    if not line.strip() or line.startswith('#'): continue
    alias, year, path = [part.strip() for part in line.split('|', 2)]
    if alias in chosen:
        url = f'https://archive.org/download/sonniss-gdc-{year}-game-audio-bundle-normalized/' + urllib.parse.quote(path)
        jobs.append((alias, url))
def fetch(job):
    alias, url = job
    target = dest / (alias + '.wav')
    if target.exists() and target.stat().st_size > 1000: return alias + ' cached'
    result = subprocess.run(['curl','-L','-s','--fail','--max-time','45','--retry','1','-o',str(target),url])
    if result.returncode or not target.exists() or target.stat().st_size < 1000:
        raise RuntimeError('Download failed: ' + alias)
    return alias + ' ready'
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    for result in pool.map(fetch, jobs): print(result, flush=True)
