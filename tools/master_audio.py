"""Master audio per YouTube: -14 LUFS integrati e picco reale ≤ -1 dBTP MISURATO DOPO la codifica AAC.

  python3 tools/master_audio.py <mix.wav> <uscita.m4a>
Catena: guadagno → limitatore con sovracampionamento 4x (ferma i picchi tra i campioni) → AAC 320k (a bitrate alto la codifica alza meno i picchi).
Il guadagno si corregge finché la loudness dopo il limitatore è -14 ±0,2; se l'AAC fa salire il picco oltre -1 dBTP
si abbassa la soglia del limitatore (si riparte sempre dal WAV, mai da un AAC già codificato).
"""
import re
import subprocess
import sys

src, dst = sys.argv[1], sys.argv[2]
tmp = dst + '.tmp.wav'


def measure(path):
    err = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    summ = err[err.rfind('Summary:'):]
    i = float(re.search(r'I:\s+(-?[\d.]+) LUFS', summ).group(1))
    p = float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', summ).group(1))
    return i, p


def render(gain, ceil_db):
    lim = 10 ** (ceil_db / 20)
    af = f'volume={gain:.2f}dB,aresample=192000,alimiter=limit={lim:.4f}:attack=1:release=60:level=false,aresample=48000'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '48000', '-c:a', 'pcm_s16le', tmp], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', dst], check=True)


i0, _ = measure(src)
gain, ceil = -14 - i0, -2.0
for it in range(8):
    render(gain, ceil)
    i, p = measure(dst)
    print(f'passo {it + 1}: guadagno {gain:+.2f} dB, soglia {ceil:.1f} dBFS → {i:.1f} LUFS, picco reale {p:.1f} dBTP')
    ok_i = abs(i + 14) <= 0.2
    ok_p = p <= -1.0
    if ok_i and ok_p:
        break
    if not ok_p:
        ceil -= (p + 1.0) + 0.2
    if not ok_i:
        gain += -14 - i
subprocess.run(['rm', '-f', tmp])
print(f'MASTER {dst}: {i:.1f} LUFS, {p:.1f} dBTP')
