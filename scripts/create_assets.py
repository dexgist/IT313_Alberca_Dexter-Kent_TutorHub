"""Generate the original TutorHub book emblem using only Python's standard library."""
import math
import struct
import zlib
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / 'assets'

def png(path, size, transparent, emblem_scale=1.0):
    pixels = [bytearray([0, 0, 0, 0] if transparent else [16, 40, 63, 255]) * size for _ in range(size)]
    def polygon(points, color):
        pts = [(size / 2 + (x - 512) * size / 1024 * emblem_scale,
                size / 2 + (y - 512) * size / 1024 * emblem_scale) for x, y in points]
        for y in range(max(0, int(min(p[1] for p in pts))), min(size, int(max(p[1] for p in pts)) + 1)):
            cuts = []
            for a, b in zip(pts, pts[1:] + pts[:1]):
                if (a[1] <= y < b[1]) or (b[1] <= y < a[1]):
                    cuts.append(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]))
            cuts.sort()
            for l, r in zip(cuts[::2], cuts[1::2]):
                start, end = max(0, int(l)), min(size, int(r))
                if end > start:
                    pixels[y][start*4:end*4] = bytes(color) * (end-start)
    teal = (67, 202, 195, 255)
    white = (238, 251, 250, 255)
    polygon([(250,390),(355,365),(468,404),(492,431),(492,718),(442,676),(350,650),(250,671)], white)
    polygon([(774,390),(669,365),(556,404),(532,431),(532,718),(582,676),(674,650),(774,671)], teal)
    polygon([(512,222),(531,270),(579,289),(531,307),(512,356),(493,307),(445,289),(493,270)], teal)
    for y in (461, 509, 557):
        polygon([(286,y),(355,y-13),(444,y+16),(444,y+28),(355,y),(286,y+13)], (63,104,124,255))
    raw = b''.join(b'\x00' + row for row in pixels)
    def chunk(kind, data):
        return struct.pack('!I',len(data)) + kind + data + struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)
    image = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR',struct.pack('!2I5B',size,size,8,6,0,0,0))
    image += chunk(b'IDAT',zlib.compress(raw,9)) + chunk(b'IEND',b'')
    path.write_bytes(image)

if __name__ == '__main__':
    ASSETS.mkdir(exist_ok=True)
    png(ASSETS / 'icon.png', 1024, False)
    png(ASSETS / 'android-icon-foreground.png', 1024, True, 0.88)
    png(ASSETS / 'splash-icon.png', 512, True)
    png(ASSETS / 'favicon.png', 64, False)
