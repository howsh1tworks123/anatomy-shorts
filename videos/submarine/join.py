# Join the rendered chapters: video copied as is, one continuous sound track. python3 join.py
import subprocess as sp, glob, os, json
os.chdir(os.path.dirname(os.path.abspath(__file__))); P = [f'parts/{i:02d}.mp4' for i in range(18)]; N = []
for p in P: N.append(int(sp.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p]).decode().strip().strip(',')))
open('parts/list.txt', 'w').write(''.join(f"file '{os.path.basename(p)}'\n" for p in P)); json.dump(N, open('chapters.json', 'w'))
# the sound (voice, effects, room tones, music) comes from sound.py: cd voice; uv run python ../videos/submarine/sound.py ../videos/submarine/parts/sound.wav all
dur = float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'parts/sound.wav'])); assert abs(dur - sum(N) / 30) < 0.002, ('sound and picture differ in length', dur, sum(N) / 30)
sp.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'parts/list.txt', '-i', 'parts/sound.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', 'submarine.mp4'])
print(sum(N), 'frames', round(sum(N) / 30 / 60, 2), 'min', round(os.path.getsize('submarine.mp4') / 1e6), 'MB')
