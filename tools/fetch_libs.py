"""Scarica le librerie audio esterne in libs/ (fuori da git).

  python3 tools/fetch_libs.py            # tutto quello che manca
Contenuto:
  libs/vsco/      orchestra campionata VSCO 2 Community Edition (CC0), file SFZ + WAV  (~2,8 GB)
  libs/vdrums/    batteria jazz Virtuosity Drums (CC0): microfoni "mid" (charleston, ride, rullante, tom) + shaker, cabasa, claves, bonghi
  libs/kenney/    pacchetti audio Kenney (CC0): impatti, foley RPG, casinò (carte), interfaccia
  libs/sonniss/   effetti registrati scelti dai bundle Sonniss GDC (licenza Sonniss: uso commerciale, niente
                  ridistribuzione dei file grezzi) — elenco in tools/libs/sonniss.txt
"""
import os, subprocess, sys, urllib.parse, zipfile, io, urllib.request

ROOT = os.path.join(os.path.dirname(__file__), '..')
LIBS = os.path.join(ROOT, 'libs')

KENNEY = {
    'kenney_impact-sounds': 'https://kenney.nl/media/pages/assets/impact-sounds/87b4ddecda-1677589768/kenney_impact-sounds.zip',
    'kenney_rpg-audio': 'https://kenney.nl/media/pages/assets/rpg-audio/8e99002d76-1677590336/kenney_rpg-audio.zip',
    'kenney_casino-audio': 'https://kenney.nl/media/pages/assets/casino-audio/2472606a04-1721639069/kenney_casino-audio.zip',
    'kenney_interface-sounds': 'https://kenney.nl/media/pages/assets/interface-sounds/fa43c1dd4d-1677589452/kenney_interface-sounds.zip',
}


def run(cmd, **kw):
    print('$', ' '.join(cmd)); subprocess.run(cmd, check=True, **kw)


def vsco():
    d = os.path.join(LIBS, 'vsco')
    if os.path.exists(os.path.join(d, 'SViolinPizz.sfz')): return
    run(['git', 'clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '1', '-b', 'SFZ',
         'https://github.com/sgossner/VSCO-2-CE', d])
    run(['git', 'sparse-checkout', 'init', '--no-cone'], cwd=d)
    with open(os.path.join(d, '.git', 'info', 'sparse-checkout'), 'w') as f:
        f.write('/*\n!/Miscellania Raw/\n!/Keys/Organ/\n')
    run(['git', 'checkout', '-q', 'SFZ'], cwd=d)
    run(['rm', '-rf', os.path.join(d, '.git')])


def vdrums():
    d = os.path.join(LIBS, 'vdrums')
    if os.path.isdir(os.path.join(d, 'Samples')): return
    run(['git', 'clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '1', 'https://github.com/sfzinstruments/virtuosity_drums', d])
    run(['git', 'sparse-checkout', 'init', '--no-cone'], cwd=d)
    with open(os.path.join(d, '.git', 'info', 'sparse-checkout'), 'w') as f:
        f.write('/LICENSE\n/README.md\n' + ''.join(f'/Samples/{p}/\n' for p in (
            'mid/hh', 'mid/ride', 'mid/kick', 'mid/snare', 'mid/ltom', 'perc/mid/shaker', 'perc/mid/cabasa', 'perc/mid/claves',
            'perc/mid/bongol', 'perc/mid/bongoh')))
    run(['git', 'checkout', '-q', 'master'], cwd=d)
    run(['rm', '-rf', os.path.join(d, '.git')])


def kenney():
    for name, url in KENNEY.items():
        d = os.path.join(LIBS, 'kenney', name)
        if os.path.isdir(d): continue
        data = urllib.request.urlopen(url, timeout=120).read()
        zipfile.ZipFile(io.BytesIO(data)).extractall(d)
        print('kenney', name)


def sonniss():
    d = os.path.join(LIBS, 'sonniss')
    os.makedirs(d, exist_ok=True)
    for line in open(os.path.join(ROOT, 'tools', 'libs', 'sonniss.txt'), encoding='utf-8'):
        if not line.strip() or line.startswith('#'): continue
        alias, year, path = [x.strip() for x in line.split('|', 2)]
        out = os.path.join(d, alias + '.wav')
        if os.path.exists(out) and os.path.getsize(out) > 1000: continue
        url = (f'https://archive.org/download/sonniss-gdc-{year}-game-audio-bundle-normalized/'
               + urllib.parse.quote(path))
        r = subprocess.run(['curl', '-sL', '--retry', '4', '--retry-delay', '2', '-m', '600', '-o', out, '-w', '%{http_code}', url],
                           capture_output=True, text=True)
        ok = r.stdout.strip() == '200' and os.path.getsize(out) > 1000
        print(('ok  ' if ok else 'ERR ') + alias, r.stdout.strip())
        if not ok and os.path.exists(out): os.remove(out)


if __name__ == '__main__':
    os.makedirs(LIBS, exist_ok=True)
    what = sys.argv[1:] or ['vsco', 'vdrums', 'kenney', 'sonniss']
    for w in what: globals()[w]()
