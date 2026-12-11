"""Upload one Short to the channel, only when asked.
usage: python publish/youtube_upload.py videos/jet-engine/youtube.json [--dry-run]

Auth: the request carries a placeholder bearer token. In the cloud session the network proxy
swaps in the channel's real OAuth access token, saved as a network secret for www.googleapis.com
(scope https://www.googleapis.com/auth/youtube.upload). Access tokens last an hour, so a fresh one
is saved right before each upload. Elsewhere, set YT_ACCESS_TOKEN instead.
The video goes up with the privacy in the JSON (default private); make it public in YouTube Studio."""
import json, os, sys, pathlib, requests
meta_path = pathlib.Path(sys.argv[1]); dry = "--dry-run" in sys.argv
m = json.loads(meta_path.read_text()); video = meta_path.parent / m["file"]
assert video.exists(), f"missing {video}"
assert len(m["title"]) <= 100 and "<" not in m["title"] + m["description"], "title over 100 chars or contains <"
assert len(m["description"].encode()) <= 5000, "description over 5000 bytes"
body = {"snippet": {"title": m["title"], "description": m["description"], "tags": m.get("tags", []), "categoryId": m.get("categoryId", "28")},
        "status": {"privacyStatus": m.get("privacy", "private"), "selfDeclaredMadeForKids": m.get("madeForKids", False),
                   "containsSyntheticMedia": m.get("containsSyntheticMedia", False)}}
size = video.stat().st_size
print(f"{video} ({size/1e6:.1f} MB)\n{json.dumps(body, indent=1)}")
if dry: sys.exit("dry run: nothing uploaded")
H = {"Authorization": "Bearer " + os.environ.get("YT_ACCESS_TOKEN", "ya29.placeholder-replaced-by-proxy")}
r = requests.post("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
                  headers={**H, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)},
                  data=json.dumps(body), timeout=60)
if r.status_code != 200: sys.exit(f"start failed {r.status_code}: {r.text[:500]}")
url = r.headers["Location"]
with open(video, "rb") as f:
    r = requests.put(url, headers={**H, "Content-Type": "video/mp4", "Content-Length": str(size)}, data=f, timeout=1800)
if r.status_code not in (200, 201): sys.exit(f"upload failed {r.status_code}: {r.text[:500]}")
v = r.json(); print("uploaded:", f"https://youtube.com/shorts/{v['id']}", "status:", v.get("status", {}).get("uploadStatus"), v.get("status", {}).get("privacyStatus"))
json.dump({"id": v["id"], "url": f"https://youtube.com/shorts/{v['id']}"}, open(meta_path.parent / "youtube-uploaded.json", "w"), indent=1)
