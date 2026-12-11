# Uploading to YouTube

Uploads happen only when Kristian asks for one. Nothing here runs on a schedule.

Each video folder has a `youtube.json` (file, title, description, tags, privacy). On command:

1. Kristian makes a fresh access token (steps below, about a minute) and pastes it into the secure credential form Claude opens. It never goes in the chat.
2. Claude runs `python publish/youtube_upload.py videos/<name>/youtube.json`, which uploads the file and writes `youtube-uploaded.json` with the link.
3. The video arrives as **private**. Check it in YouTube Studio and make it public there.

`--dry-run` prints what would be sent without uploading.

## One-time setup (Google Cloud)

1. Go to console.cloud.google.com and create a project, for example "How Sht Works uploads".
2. APIs & Services > Library: enable **YouTube Data API v3**.
3. OAuth consent screen (Google Auth Platform): User type **External**. Fill in the app name and your email. Under Audience, add the Google account that owns the channel as a **test user**.
4. Credentials > Create credentials > OAuth client ID: type **Web application**. Add `https://developers.google.com/oauthplayground` as an authorized redirect URI. Keep the client ID and secret to yourself.
5. While the project is unaudited, YouTube locks every video uploaded through it as private. To post public videos straight from the API, request an audit: https://support.google.com/youtube/contact/yt_api_form. Until then, make videos public by hand in Studio, or re-upload them there.

## A fresh token for each upload (expires after 1 hour)

1. Open https://developers.google.com/oauthplayground.
2. Click the gear icon, tick **Use your own OAuth credentials**, and paste your client ID and secret.
3. In Step 1, type the scope `https://www.googleapis.com/auth/youtube.upload` and click **Authorize APIs**. Sign in with the channel's account and pick the How Sh\*t Works channel.
4. Step 2: click **Exchange authorization code for tokens** and copy the **access token** (it starts with `ya29.`).
5. Paste it into the credential form Claude opens for `www.googleapis.com`.
