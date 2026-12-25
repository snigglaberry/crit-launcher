"""HTTP helpers shared by every feature (JSON/text/bytes fetches, downloads, authenticated calls)."""

import json
import os
import ssl
import time
import urllib.error
import urllib.request
from functools import lru_cache
from pathlib import Path

import certifi

from .fsutil import file_sha1, file_sha256


USER_AGENT = "CritLauncher/1.0 (+https://critlauncher.xyz)"


@lru_cache(maxsize=1)
def _https_context():
    # Keep system/custom CAs and add Mozilla's roots for machines with an incomplete trust store.
    context = ssl.create_default_context()
    context.load_verify_locations(cafile=certifi.where())
    return context


def http_open(request, timeout: int = 30):
    """Open a request with system and bundled CAs, including after HTTPS redirects."""
    return urllib.request.urlopen(request, timeout=timeout, context=_https_context())


def http_get_json(url: str, timeout: int = 20, retries: int = 2):
    last = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
            with http_open(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code in (400, 401, 403, 404):
                raise
            last = exc
        except Exception as exc:
            last = exc
        time.sleep(0.8 * (attempt + 1))
    raise last


def http_post_json(url: str, payload, timeout: int = 30):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST", headers={
        "User-Agent": USER_AGENT, "Accept": "application/json", "Content-Type": "application/json"})
    with http_open(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_get_text(url: str, timeout: int = 30) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with http_open(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", "replace")


def _json_or_text(raw: bytes):
    try:
        return json.loads(raw.decode("utf-8"))
    except Exception:
        return {"raw": raw.decode("utf-8", "replace")[:300]}


def http_get_auth(url: str, token: str, timeout: int = 25):
    req = urllib.request.Request(url, headers={
        "Authorization": f"Bearer {token}", "User-Agent": USER_AGENT, "Accept": "application/json"})
    try:
        with http_open(req, timeout=timeout) as resp:
            return resp.status, _json_or_text(resp.read())
    except urllib.error.HTTPError as exc:
        return exc.code, _json_or_text(exc.read())


def http_download(url: str, dest: Path, expected_size=None, expected_sha1=None,
                  progress_cb=None, chunk_size: int = 65536, user_agent=None):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_name(dest.name + ".part")
    req = urllib.request.Request(url, headers={"User-Agent": user_agent or USER_AGENT})
    with http_open(req, timeout=30) as resp, open(tmp, "wb") as f:
        while True:
            chunk = resp.read(chunk_size)
            if not chunk:
                break
            f.write(chunk)
            if progress_cb:
                progress_cb(len(chunk))
    if expected_sha1:
        # 40 hex chars is sha1 (Mojang), 64 is sha256 (signed update sums, pinned jars).
        digest = file_sha256 if len(expected_sha1) == 64 else file_sha1
        if digest(tmp) != expected_sha1.lower():
            tmp.unlink(missing_ok=True)
            raise IOError(f"Checksum mismatch for {dest.name}")
    os.replace(tmp, dest)


def http_get_bytes(url: str, limit=None, timeout: int = 60) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with http_open(req, timeout=timeout) as resp:
        return resp.read(limit) if limit else resp.read()


def http_send(method: str, url: str, token=None, data=None, content_type=None, timeout: int = 30, headers=None):
    hdrs = {"User-Agent": USER_AGENT, "Accept": "application/json"}
    if token:
        hdrs["Authorization"] = f"Bearer {token}"
    if content_type:
        hdrs["Content-Type"] = content_type
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with http_open(req, timeout=timeout) as resp:
            return resp.status, _json_or_text(resp.read())
    except urllib.error.HTTPError as exc:
        return exc.code, _json_or_text(exc.read())
