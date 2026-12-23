# Covers for the long videos

Lit 3D covers made with Blender as a Python module. The look: deep blue, cream lines, orange on everything cut open, one subject filling the frame, no writing.

    uv venv --python 3.11 /home/user/covers/.venv
    uv pip install --python /home/user/covers/.venv/bin/python bpy pillow
    bash all.sh            # all four at full quality, into each video's folder
    ONLY="rig:oil-rig" bash all.sh 110

| File | Video | Goes to |
|---|---|---|
| sub.py | submarine | videos/submarine/thumbnail.png |
| atom.py | nuclear, only the atoms | videos/nuclear/thumbnail.png |
| plant.py | nuclear, the plant itself | videos/nuclear/thumbnail-plant.png |
| rig.py | oil rig | videos/oil-rig/thumbnail.png |

kit.py holds the shapes, people, lights and the finish. sub.py, rig.py and plant.py take other cameras through CAMS, e.g. `CAMS='[{"p":[38,-33,7],"to":[4,0,2],"lens":33,"roll":-14}]'`.
Compare a new cover with the rivals at about 400 px wide before it is sent. Keep the bottom right corner free: YouTube puts the length there.
