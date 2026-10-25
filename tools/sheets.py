# Unisce i fotogrammi di controllo (out/<id>/stills) in fogli 3x3 con il secondo stampato. Uso: python3 tools/sheets.py <id> <prefisso>
import os, subprocess, sys
vid, pre = sys.argv[1], sys.argv[2]
d = f'out/{vid}/stills'
o = f'out/{vid}/sheets'
os.makedirs(o, exist_ok=True)
fs = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
# verticale (Short) o orizzontale (video lungo): la cella segue il formato dei fotogrammi
wh = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f'{d}/{fs[0]}'], capture_output=True, text=True).stdout.strip().split(',')
cw, ch = (360, 640) if int(wh[1]) > int(wh[0]) else (640, 360)
for k in range(0, len(fs), 9):
    grp = fs[k:k + 9]
    args = []
    for f in grp: args += ['-i', f'{d}/{f}']
    n = len(grp)
    filt = ''.join(f"[{i}:v]scale={cw}:{ch},drawtext=text='{int(grp[i][1:6])/30:.1f}':x=8:y=8:fontsize=28:fontcolor=yellow:box=1:boxcolor=black[v{i}];" for i in range(n))
    while n < 9:
        args += ['-f', 'lavfi', '-i', f'color=black:s={cw}x{ch}']; filt += f'[{n}:v]null[v{n}];'; n += 1
    filt += ''.join(f'[v{i}]' for i in range(9)) + 'xstack=inputs=9:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0|0_h0+h1|w0_h0+h1|w0+w1_h0+h1[o]'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *args, '-filter_complex', filt, '-map', '[o]', '-frames:v', '1', '-q:v', '4', f'{o}/{pre}_{k // 9}.jpg'], check=True)
print(len(fs), 'fotogrammi')
