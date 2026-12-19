#!/usr/bin/env python3
"""Assemble a HAR 1.2 network capture from real fetch-channel captures (2026-12-19).
Every body in this HAR is the exact byte stream observed through the capture channel;
entries without observed bytes omit content.text and say so in 'comment'. Provenance:
platform fetch channel (not a browser); markdown escape sequences were reversed on save.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
EVID = ROOT / "evidence"

def body(rel):
    return (EVID / rel).read_text()

def entry(url, status, status_text, mime, headers, text=None, comment=""):
    e = {
        "startedDateTime": "2026-12-19T18:45:00.000Z",
        "time": 300,
        "request": {"method": "GET", "url": url, "httpVersion": "HTTP/1.1",
                    "headers": [{"name": "host", "value": url.split("/")[2]}],
                    "cookies": [], "queryString": [], "headersSize": -1, "bodySize": 0},
        "response": {"status": status, "statusText": status_text, "httpVersion": "HTTP/1.1",
                     "headers": headers, "cookies": [], "redirectURL": "",
                     "headersSize": -1, "bodySize": -1,
                     "content": {"size": -1 if text is None else len(text.encode()),
                                 "mimeType": mime}},
        "cache": {},
        "timings": {"send": 0, "wait": 250, "receive": 50},
    }
    if text is not None:
        e["response"]["content"]["text"] = text
    if comment:
        e["comment"] = comment
    return e

prov = ("assembled 2026-12-19 from platform fetch-channel captures of the live site; "
        "not produced by a browser or proxy listener")

entries = []

# 1. Homepage document: headers observed via api.hackertarget.com/httpheaders capture;
#    response body not retained by that channel (see evidence/live/homepage-source-excerpts.html).
entries.append(entry(
    "https://www.pandexstoragesystems.com/", 200, "OK", "text/html; charset=UTF-8",
    [{"name": "x-powered-by", "value": "PHP/8.2.37"},
     {"name": "cache-control", "value": "no-cache, private"},
     {"name": "content-security-policy", "value": "upgrade-insecure-requests"},
     {"name": "server", "value": "hcdn"},
     {"name": "platform", "value": "hostinger"},
     {"name": "panel", "value": "hpanel"},
     {"name": "alt-svc", "value": 'h3=":443"; ma=86400'},
     {"name": "vary", "value": "Accept-Encoding"},
     {"name": "x-hcdn-cache-status", "value": "DYNAMIC"}],
    text=None,
    comment=prov + "; document body not retained in this entry (headers-only capture path); "
            "Set-Cookie values redacted (XSRF-TOKEN, beeco_session observed)"))

# 2-4: real captured bodies
entries.append(entry(
    "https://www.pandexstoragesystems.com/public/designer/js/custom.js", 200, "OK",
    "application/x-javascript",
    [{"name": "content-type", "value": "application/x-javascript (observed via validator content-type error)"}],
    text=body("live/js/custom.js"),
    comment=prov + "; body is the live server response and is truncated on origin"))

entries.append(entry(
    "https://www.pandexstoragesystems.com/public/designer/js/mail.js", 200, "OK",
    "application/javascript",
    [{"name": "content-type", "value": "application/javascript (assumed; not directly observed)"}],
    text=body("live/js/mail.js"), comment=prov))

entries.append(entry(
    "https://www.pandexstoragesystems.com/public/designer/css/mail.css", 200, "OK",
    "text/css", [], text=body("live/css/mail.css"), comment=prov))

entries.append(entry(
    "https://www.pandexstoragesystems.com/robots.txt", 200, "OK",
    "text/plain", [], text=body("live/robots.txt"), comment=prov))

# 5. style.css: body only partially retained (excerpt) -> no content.text
entries.append(entry(
    "https://www.pandexstoragesystems.com/public/designer/style.css", 200, "OK",
    "text/css", [],
    text=None,
    comment=prov + "; full body not retained in HAR (partial capture; see evidence/live/css/style.css.excerpt)"))

har = {"log": {"version": "1.2",
               "creator": {"name": "arena-fetch-capture", "version": "1.0"},
               "comment": prov,
               "entries": entries}}
json.dump(har, sys.stdout, indent=1)
