#!/usr/bin/env python3
"""Generate simple icon PNGs for the PWA."""
import struct, zlib, base64

def png(size, bg=(91,108,249), fg=(255,255,255)):
    """Generate a minimal PNG with a rounded square and a bell icon."""
    def chunk(name, data):
        c = zlib.crc32(name + data) & 0xffffffff
        return struct.pack('>I', len(data)) + name + data + struct.pack('>I', c)

    def row(pixels):
        return b'\x00' + b''.join(struct.pack('BBB', *p) for p in pixels)

    pixels = []
    cx, cy, r = size//2, size//2, size*2//5
    for y in range(size):
        row_px = []
        for x in range(size):
            dx, dy = x-cx, y-cy
            if dx*dx + dy*dy <= r*r:
                row_px.append(fg)
            else:
                row_px.append(bg)
        pixels.append(row(row_px))

    raw = b''.join(pixels)
    compressed = zlib.compress(raw)

    ihdr = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)
    idat = compressed

    data  = b'\x89PNG\r\n\x1a\n'
    data += chunk(b'IHDR', ihdr)
    data += chunk(b'IDAT', idat)
    data += chunk(b'IEND', b'')
    return data

import os
out = '/home/claude/mintreminder/public'
os.makedirs(out, exist_ok=True)

with open(f'{out}/icon-192.png', 'wb') as f:
    f.write(png(192))
with open(f'{out}/icon-512.png', 'wb') as f:
    f.write(png(512))
with open(f'{out}/icon-72.png', 'wb') as f:
    f.write(png(72))

print("Icons generated.")
