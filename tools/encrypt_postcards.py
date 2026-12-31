#!/usr/bin/env python3
"""Encrypt the postcards so that only someone with the password can see them.

The originals (postcards.json and its photos and videos) live outside this
repo, because the repo is public. To add or change postcards, edit them there
and run this from the repo's top folder:

    python3 tools/encrypt_postcards.py ../postcards-private

It asks for the password and writes postcards/. Unchanged files are left
alone. A different password re-encrypts everything.

In postcards.json, a card has a "photo" or "video" path, a "caption", and
optionally "full": true for its own row at its original aspect ratio.

Needs: pip install cryptography
"""
import getpass
import hashlib
import json
import mimetypes
import os
import secrets
import struct
import sys
from pathlib import Path

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ITERATIONS = 1_000_000
OUT = Path(__file__).resolve().parent.parent / "postcards"
DATA = OUT / "data.enc"  # salt (16) | iterations (4) | iv (12) | ciphertext


def derive(password, salt, iterations):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations, 32)


def encrypt(key, plain):
    iv = os.urandom(12)
    return iv + AESGCM(key).encrypt(iv, plain, None)


def main():
    source = Path(sys.argv[1])
    sections = json.loads((source / "postcards.json").read_text("utf-8"))
    password = os.environ.get("POSTCARDS_PASSWORD") or getpass.getpass("Password: ")

    # Reuse the current key and files when the password hasn't changed.
    known, key, header = {}, None, None
    if DATA.exists():
        blob = DATA.read_bytes()
        old_key = derive(password, blob[:16], struct.unpack(">I", blob[16:20])[0])
        try:
            old = json.loads(AESGCM(old_key).decrypt(blob[20:32], blob[32:], None))
            key, header = old_key, blob[:20]
            known = {c["sha256"]: c["file"] for s in old for c in s["cards"]}
        except InvalidTag:
            print("New password: encrypting everything again.")
    if key is None:
        salt = os.urandom(16)
        key = derive(password, salt, ITERATIONS)
        header = salt + struct.pack(">I", ITERATIONS)

    OUT.mkdir(exist_ok=True)
    keep = {DATA.name}
    result = []
    for section in sections:
        cards = []
        for card in section["cards"]:
            path = card.get("video") or card["photo"]
            plain = (source / path).read_bytes()
            digest = hashlib.sha256(plain).hexdigest()
            name = known.get(digest)
            if not name or not (OUT / name).exists():
                name = secrets.token_hex(8) + ".enc"
                (OUT / name).write_bytes(encrypt(key, plain))
                known[digest] = name
            keep.add(name)
            cards.append({
                "file": name,
                "type": mimetypes.guess_type(path)[0],
                "full": bool(card.get("full")),
                "caption": card["caption"],
                "sha256": digest,
            })
        result.append({"title": section["title"], "description": section["description"], "cards": cards})

    DATA.write_bytes(header + encrypt(key, json.dumps(result, ensure_ascii=False).encode()))
    for path in OUT.glob("*.enc"):
        if path.name not in keep:
            path.unlink()
    print(f"{sum(len(s['cards']) for s in result)} postcards encrypted into {OUT}")


if __name__ == "__main__":
    main()
