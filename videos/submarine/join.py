# Join the rendered chapters: video copied as is, one continuous sound track cut to whole frames. python3 join.py
import subprocess as sp, glob, os, json
os.chdir(os.path.dirname(os.path.abspath(__file__))); P = [f'parts/{i:02d}.mp4' for i in range(18)]; N = []
for p in P: N.append(int(sp.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p]).decode().strip().strip(',')))
open('parts/list.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in P)); json.dump(N, open('chapters.json', 'w'))
inp = sum([['-i', f'audio/{i:02d}/narration.wav'] for i in range(18)], [])
fc = ';'.join(f'[{i}:a]aresample=48000,apad,atrim=0:{n / 30:.6f},asetpts=PTS-STARTPTS[a{i}]' for i, n in enumerate(N)) + ';' + ''.join(f'[a{i}]' for i in range(18)) + 'concat=n=18:v=0:a=1[a]'
sp.check_call(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', fc, '-map', '[a]', '-c:a', 'pcm_s16le', 'parts/sound.wav'])
sp.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'parts/list.txt', '-i', 'parts/sound.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'submarine.mp4'])
print(sum(N), 'frames', round(sum(N) / 30 / 60, 2), 'min', round(os.path.getsize('submarine.mp4') / 1e6), 'MB')
