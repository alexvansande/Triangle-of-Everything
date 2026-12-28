#!/usr/bin/env python3
"""Post a video (or a link) on the author's X account.

The author, 2026-12-08: Shorts go up as videos on X, long videos as links to YouTube, and the post's
text is decided each time a video is scheduled. So this script posts only what it is handed, and only
with --yes; without it, it prints what it would do.

  x-publish.py login                      sign in once (opens a link; needs a browser on this Mac)
  x-publish.py whoami                     which account the stored sign-in is (posts nothing)
  x-publish.py post --text "..." [--gif loop.gif] [--video file.mp4] [--reply "..."] [--yes]

A --gif goes first in the post, before the video, so it plays on its own in the timeline (the author,
2026-12-28: "the gif goes in the same post but attached first so it plays"). X's API documents one GIF
or one video a post (docs.x.com, 2026-12-28); the X app mixes them. If X refuses the pair, nothing is
posted, and the queue entry is marked for posting by hand.

Setup (once): the app's OAuth 2.0 Client ID and Client Secret in ~/.config/x-publish/keys.json
("client_id", "client_secret"); in the app's user authentication settings, read and write, a
confidential client (web app / bot), callback http://127.0.0.1:8721/callback. Sign-in tokens are kept
in ~/.config/x-publish/token.json (X_CONFIG_DIR moves both). Apps made after 2026-12-01 have no
OAuth 1.0a, so there is no access token and secret to paste: it is this sign-in or nothing.

API as documented at docs.x.com on 2026-12-08: /2/oauth2/token, /2/media/upload/{initialize,
<id>/append,<id>/finalize}, /2/tweets. media_category tweet_video (amplify_video is for ads); how
long a video may be follows the account (Premium), not the API plan.
"""
import argparse, base64, datetime, hashlib, http.server, json, os, secrets, sys, time, urllib.error, urllib.parse, urllib.request, uuid

CONF = os.path.expanduser(os.environ.get("X_CONFIG_DIR", "~/.config/x-publish"))
KEYS, TOKEN = os.path.join(CONF, "keys.json"), os.path.join(CONF, "token.json")
REDIRECT = os.environ.get("X_REDIRECT", "http://127.0.0.1:8721/callback")
SCOPES = "tweet.read tweet.write users.read media.write offline.access"
API = "https://api.x.com"
CHUNK = 4 * 1024 * 1024


def keys():
    k = json.load(open(KEYS))
    if not k.get("client_id"):
        sys.exit(f'No "client_id" in {KEYS}: add the app\'s OAuth 2.0 Client ID and Client Secret.')
    return k


def call(method, url, headers=None, data=None, ok=(200, 201, 202, 204)):
    req = urllib.request.Request(url, data=data, method=method, headers={"User-Agent": "x-publish", **(headers or {})})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            body = r.read()
            return json.loads(body) if body.strip() else {}
    except urllib.error.HTTPError as e:
        sys.exit(f"{method} {url.split('?')[0]} -> {e.code}: {e.read().decode(errors='replace')[:600]}")


def token_request(fields):
    k = keys()
    head = {"Content-Type": "application/x-www-form-urlencoded"}
    if k.get("client_secret"):   # (a confidential client signs with Basic; a public one sends its id)
        head["Authorization"] = "Basic " + base64.b64encode(f'{k["client_id"]}:{k["client_secret"]}'.encode()).decode()
    else:
        fields = {**fields, "client_id": k["client_id"]}
    t = call("POST", API + "/2/oauth2/token", head, urllib.parse.urlencode(fields).encode())
    t["at"] = time.time()
    fd = os.open(TOKEN, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        json.dump(t, f)
    return t


def access():
    if not os.path.exists(TOKEN):
        sys.exit("Not signed in: run  x-publish.py login")
    t = json.load(open(TOKEN))
    if time.time() > t["at"] + t.get("expires_in", 7200) - 120:   # (two hours; the refresh token renews it)
        if not t.get("refresh_token"):
            sys.exit("The sign-in has expired and has no refresh token: run  x-publish.py login")
        t = token_request({"grant_type": "refresh_token", "refresh_token": t["refresh_token"]})
    return {"Authorization": "Bearer " + t["access_token"]}


def login(a):
    k, state, verifier = keys(), secrets.token_urlsafe(16), secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
    url = "https://x.com/i/oauth2/authorize?" + urllib.parse.urlencode({
        "response_type": "code", "client_id": k["client_id"], "redirect_uri": REDIRECT, "scope": SCOPES,
        "state": state, "code_challenge": challenge, "code_challenge_method": "S256"}, quote_via=urllib.parse.quote)
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            got.update({n: v[0] for n, v in q.items()})
            self.send_response(200); self.send_header("Content-Type", "text/plain; charset=utf-8"); self.end_headers()
            self.wfile.write("Signed in. You can close this tab.".encode())
        def log_message(self, *_): pass

    u = urllib.parse.urlparse(REDIRECT)
    srv = http.server.HTTPServer((u.hostname, u.port), H)
    srv.timeout = a.wait
    print("Open this on this Mac, signed in to the X account to post from, and approve:\n\n" + url + "\n", flush=True)
    if a.open:
        os.system("open " + "'" + url + "'")
    end = time.time() + a.wait
    while "code" not in got and "error" not in got and time.time() < end:
        srv.handle_request()   # (the code lives 30 s: it is exchanged the moment the browser comes back)
    if got.get("state") != state or "code" not in got:
        sys.exit("No sign-in: " + (got.get("error_description") or got.get("error") or "timed out or the state did not match"))
    token_request({"grant_type": "authorization_code", "code": got["code"], "redirect_uri": REDIRECT, "code_verifier": verifier})
    whoami(a)


def whoami(_):
    d = call("GET", API + "/2/users/me", access())["data"]
    print(f'Signed in as @{d["username"]} ({d["name"]}, id {d["id"]})')
    return d


def upload(path, head):
    size, gif = os.path.getsize(path), path.lower().endswith(".gif")   # (a GIF: 15 MB at most)
    mid = call("POST", API + "/2/media/upload/initialize", {**head, "Content-Type": "application/json"},
               json.dumps({"media_type": "image/gif", "total_bytes": size, "media_category": "tweet_gif"} if gif else
                          {"media_type": "video/mp4", "total_bytes": size, "media_category": "tweet_video"}).encode())["data"]["id"]
    with open(path, "rb") as f:
        i = 0
        while chunk := f.read(CHUNK):
            b = uuid.uuid4().hex
            body = (f'--{b}\r\nContent-Disposition: form-data; name="segment_index"\r\n\r\n{i}\r\n'
                    f'--{b}\r\nContent-Disposition: form-data; name="media"; filename="chunk"\r\nContent-Type: application/octet-stream\r\n\r\n').encode() + chunk + f"\r\n--{b}--\r\n".encode()
            call("POST", f"{API}/2/media/upload/{mid}/append", {**head, "Content-Type": f"multipart/form-data; boundary={b}"}, body)
            i += 1
            print(f"  uploaded {min(size, i * CHUNK) / 1e6:.0f} of {size / 1e6:.0f} MB", flush=True)
    info = call("POST", f"{API}/2/media/upload/{mid}/finalize", head)["data"].get("processing_info")
    while info and info.get("state") in ("pending", "in_progress"):
        time.sleep(info.get("check_after_secs", 5))
        info = call("GET", f"{API}/2/media/upload?command=STATUS&media_id={mid}", head)["data"].get("processing_info")
    if info and info.get("state") != "succeeded":
        sys.exit(f"X could not process {os.path.basename(path)}: {json.dumps(info)[:400]}")
    return mid


def post(a):
    gif = getattr(a, "gif", None)
    for m in (gif, a.video):
        if m and not os.path.isfile(m):
            sys.exit(f"No such file: {m}")
    print("Post:   " + a.text.replace("\n", "\n        "))
    if gif: print(f"GIF:    {gif} ({os.path.getsize(gif) / 1e6:.1f} MB, first in the post)")
    if a.video: print(f"Video:  {a.video} ({os.path.getsize(a.video) / 1e6:.0f} MB)")
    if a.reply: print("Reply:  " + a.reply.replace("\n", "\n        "))
    if not a.yes:
        print("\nNothing posted (dry run). Add --yes to post it.")
        return
    head = access()
    body = {"text": a.text}
    if gif or a.video:
        body["media"] = {"media_ids": [upload(m, head) for m in (gif, a.video) if m]}
    js = {**access(), "Content-Type": "application/json"}   # (a long upload may outlast the token)
    pid = call("POST", API + "/2/tweets", js, json.dumps(body).encode())["data"]["id"]
    print(f"Posted: https://x.com/i/status/{pid}", flush=True)
    a.url = f"https://x.com/i/status/{pid}"
    if a.reply:
        reply_to(pid, a.reply)


def reply_to(pid, text):
    js = {**access(), "Content-Type": "application/json"}
    rid = call("POST", API + "/2/tweets", js, json.dumps({"text": text, "reply": {"in_reply_to_tweet_id": pid}}).encode())["data"]["id"]
    print(f"Reply:  https://x.com/i/status/{rid}", flush=True)
    return f"https://x.com/i/status/{rid}"


def recent():
    """The account's own latest posts (no replies or reposts)."""
    h = access()
    me = call("GET", API + "/2/users/me", h)["data"]["id"]
    return call("GET", API + f"/2/users/{me}/tweets?max_results=20&exclude=replies,retweets", h).get("data", [])


def public(yt):
    """Whether the YouTube video can be seen by anyone (a private or scheduled one answers 401/403/404)."""
    try:
        urllib.request.urlopen("https://www.youtube.com/oembed?format=json&url=https://youtu.be/" + yt, timeout=30).read()
        return True
    except Exception:
        return False


def catch_up(q, today):
    """Posts this script sends whose day went by unposted (the Mac was off 14-17 Dec 2026) move to the next weekday,
    and the ones after them move forward as far as needed, keeping their order (the author, 2026-12-18: "schedule
    them to the next week day and move the others forward", and "in a way we don't need a LLM"). A day already
    holding a post (sent, or the author's own on X) is skipped. Returns whether anything moved."""
    day = lambda s: datetime.date.fromisoformat(s)
    taken = {e["date"] for e in q if e.get("posted") or e.get("find")}
    mine = sorted((e for e in q if not e.get("posted") and not e.get("find") and not e.get("byHand")), key=lambda e: e["date"])
    if not any(e["date"] < today for e in mine):
        return False
    d = day(today)
    for e in mine:
        d = max(d, day(e["date"]))
        while d.weekday() >= 5 or d.isoformat() in taken:
            d += datetime.timedelta(days=1)
        if e["date"] != d.isoformat():
            print(f'moved: {e["date"]} -> {d.isoformat()}  {e["title"]}', flush=True)
            e["date"] = d.isoformat()
        d += datetime.timedelta(days=1)
    q.sort(key=lambda e: e["date"])
    return True


def queue(a):
    """The dated posts in <config>/queue.json: [{date, title, text, gif?, video?, youtube?, approved, posted?, reply?}];
    an entry with "find" (how the text starts) is a post the author scheduled on X themself.
    Lists them; with --run, posts today's entries that are approved, not yet posted and have their video on disk
    (never an older date: catch_up() first moves a missed one to the next weekday). The author, 2026-12-09: "always add a second comment with a link to the YouTube video
    saying 'Also on YouTube:'". So an entry with "youtube" (the video's id) gets that reply under its post, unless
    the post's own text already carries the link; a video that is not public yet gets it on a later run."""
    path = os.path.join(CONF, "queue.json")
    q = json.load(open(path))
    save = lambda: json.dump(q, open(path, "w"), indent=1, ensure_ascii=False)
    today = time.strftime("%Y-%m-%d")
    # The script no longer posts on its own (the author, 2026-12-28: "Make sure the script does not posts anything again.
    # It should just keep the reply with a youtube link"): every post is scheduled on X itself. --run only finds the
    # author's posts and adds the YouTube reply; posting an entry, and moving a missed one, need --post as well, which
    # the login job (com.triangle.x-queue) does not pass.
    posting = a.run and getattr(a, "post", False)
    if posting and catch_up(q, today):
        save()
    mine = None
    for e in q:
        v = e.get("video") and os.path.join(CONF, "videos", e["video"])
        g = e.get("gif") and os.path.join(CONF, "videos", e["gif"])
        state = "posted " + e["posted"] if e.get("posted") else "not approved" if not e.get("approved") else \
            "by hand" if e.get("byHand") else "video missing" if v and not os.path.isfile(v) else "gif missing" if g and not os.path.isfile(g) else "ready"
        if state == "ready" and time.strptime(e["date"], "%Y-%m-%d").tm_wday >= 5:
            state = "weekend"   # the author, 2026-12-09: no posts on Saturdays and Sundays; give it a weekday
        if e.get("find") and not e.get("posted"):
            # the author's own post, scheduled on X itself: nothing to post, only to find once X has sent it, so the
            # YouTube reply can go under it (the author, 2026-12-10: "write a script to add the YouTube link")
            state = "the author's own"
            if a.run and e["date"] <= today:
                mine = mine or recent()
                # a warning sign the author left at the start (posts waiting for their film, 2026-12-28) is skipped
                bare = lambda t: t.lstrip("\u26a0\ufe0f ")
                hit = next((t for t in mine if bare(t["text"]).startswith(e["find"][:60])), None)
                if hit:
                    e["posted"] = f'https://x.com/i/status/{hit["id"]}'
                    save()
                    state = "posted " + e["posted"]
        yt = e.get("youtube")
        owed = bool(yt) and yt not in e["text"] and not e.get("reply")
        note = "" if not owed else "  (YouTube reply to come)" if e.get("posted") else "  (+ YouTube reply)"
        if not yt and "youtu" not in e["text"]:
            note = "  (no YouTube id: no reply)"
        print(f'{e["date"]}  {state:14}  {e["title"]}{note}', flush=True)
        if a.run and not posting and e["date"] == today and state == "ready":
            print("  not posted: this script only adds the YouTube reply now. Schedule the post on X, or run with --post.", flush=True)
        if posting and e["date"] == today and state == "ready":
            n = argparse.Namespace(text=e["text"], video=v or None, gif=g or None, reply=None, yes=True)
            e["posted"] = "started " + time.strftime("%H:%M")          # written first: a crash must not post twice
            save()
            try:
                post(n)
            except SystemExit as x:
                if not (g and v and "/2/tweets" in str(x)):
                    raise
                # X refused a GIF and a video together: nothing was posted. Kept out of later runs, for the author to post from the app
                del e["posted"]; e["byHand"] = str(x)[:300]; save()
                print(f"  not posted: X refused the GIF with the video. Post it by hand from the X app. {x}", flush=True)
                continue
            e["posted"] = n.url
            save()
        if a.run and owed and str(e.get("posted", "")).startswith("https://"):
            if not public(yt):
                print(f"  reply held: https://youtu.be/{yt} is not public yet", flush=True)
                continue
            e["reply"] = "started " + time.strftime("%H:%M")
            save()
            e["reply"] = reply_to(e["posted"].rsplit("/", 1)[1], f"Also on YouTube: https://youtu.be/{yt}")
            save()


def main():
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    s = p.add_subparsers(dest="cmd", required=True)
    l = s.add_parser("login"); l.add_argument("--wait", type=int, default=300); l.add_argument("--open", action="store_true"); l.set_defaults(f=login)
    s.add_parser("whoami").set_defaults(f=whoami)
    q = s.add_parser("post"); q.add_argument("--text", required=True); q.add_argument("--gif"); q.add_argument("--video"); q.add_argument("--reply"); q.add_argument("--yes", action="store_true"); q.set_defaults(f=post)
    u = s.add_parser("queue"); u.add_argument("--run", action="store_true"); u.add_argument("--post", action="store_true", help="with --run: also post today's entries (off by default)"); u.set_defaults(f=queue)
    a = p.parse_args(); a.f(a)


if __name__ == "__main__":
    main()
