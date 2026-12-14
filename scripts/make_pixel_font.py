#!/usr/bin/env python3
"""Build "Field Pixel", the 5x7 pixel font used by the 8-bit theme, and embed it in assets/pixel-font.css.

The glyphs below are drawn for this app. Each glyph is a list of rows, top to bottom: rows 0-6 sit on the
baseline (row 6 is the last row above it), rows 7-8 are descenders, and a capital's accent (ACC_CAP)
sits two rows above the cap height, with one empty row between. Every '#' becomes one square pixel; runs are merged into rectangles.

Run from the repo root: python3 scripts/make_pixel_font.py   (stdlib only)
"""
import base64, struct, os

PX = 128            # font units per pixel
EM = 1024           # 8 pixels per em
ADV = 6 * PX        # 5 pixel columns + 1 pixel gap: monospaced
ASC, DESC = 9 * PX, 2 * PX
STAMP = 3880000000   # fixed created/modified time (seconds since 1904) so builds are reproducible

G = {}
def glyph(ch, *rows):
    G[ch] = list(rows)

glyph(' ')
glyph('!', '..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..')
glyph('"', '.#.#.', '.#.#.')
glyph('#', '.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.')
glyph('$', '..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..')
glyph('%', '##...', '##..#', '...#.', '..#..', '.#...', '#..##', '...##')
glyph('&', '.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#')
glyph("'", '..#..', '..#..')
glyph('(', '...#.', '..#..', '.#...', '.#...', '.#...', '..#..', '...#.')
glyph(')', '.#...', '..#..', '...#.', '...#.', '...#.', '..#..', '.#...')
glyph('*', '.....', '..#..', '#.#.#', '.###.', '#.#.#', '..#..', '.....')
glyph('+', '.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....')
glyph(',', '.....', '.....', '.....', '.....', '.....', '..#..', '..#..', '.#...')
glyph('-', '.....', '.....', '.....', '#####')
glyph('.', '.....', '.....', '.....', '.....', '.....', '.##..', '.##..')
glyph('/', '.....', '....#', '...#.', '..#..', '.#...', '#....', '.....')
glyph('0', '.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.')
glyph('1', '..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.')
glyph('2', '.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####')
glyph('3', '#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.')
glyph('4', '...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.')
glyph('5', '#####', '#....', '####.', '....#', '....#', '#...#', '.###.')
glyph('6', '..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.')
glyph('7', '#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...')
glyph('8', '.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.')
glyph('9', '.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..')
glyph(':', '.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....')
glyph(';', '.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...')
glyph('<', '...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.')
glyph('=', '.....', '.....', '#####', '.....', '#####', '.....', '.....')
glyph('>', '.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...')
glyph('?', '.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..')
glyph('@', '.###.', '#...#', '....#', '.##.#', '#.#.#', '#.#.#', '.###.')
glyph('A', '.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#')
glyph('B', '####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.')
glyph('C', '.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.')
glyph('D', '###..', '#..#.', '#...#', '#...#', '#...#', '#..#.', '###..')
glyph('E', '#####', '#....', '#....', '####.', '#....', '#....', '#####')
glyph('F', '#####', '#....', '#....', '####.', '#....', '#....', '#....')
glyph('G', '.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####')
glyph('H', '#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#')
glyph('I', '.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.')
glyph('J', '..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..')
glyph('K', '#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#')
glyph('L', '#....', '#....', '#....', '#....', '#....', '#....', '#####')
glyph('M', '#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#')
glyph('N', '#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#')
glyph('O', '.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.')
glyph('P', '####.', '#...#', '#...#', '####.', '#....', '#....', '#....')
glyph('Q', '.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#')
glyph('R', '####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#')
glyph('S', '.####', '#....', '#....', '.###.', '....#', '....#', '####.')
glyph('T', '#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..')
glyph('U', '#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.')
glyph('V', '#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..')
glyph('W', '#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.')
glyph('X', '#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#')
glyph('Y', '#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..')
glyph('Z', '#####', '....#', '...#.', '..#..', '.#...', '#....', '#####')
glyph('[', '.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.')
glyph('\\', '.....', '#....', '.#...', '..#..', '...#.', '....#', '.....')
glyph(']', '.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.')
glyph('^', '..#..', '.#.#.', '#...#')
glyph('_', '.....', '.....', '.....', '.....', '.....', '.....', '#####')
glyph('`', '.#...', '..#..')
glyph('a', '.....', '.....', '.###.', '....#', '.####', '#...#', '.####')
glyph('b', '#....', '#....', '#.##.', '##..#', '#...#', '#...#', '####.')
glyph('c', '.....', '.....', '.###.', '#....', '#....', '#...#', '.###.')
glyph('d', '....#', '....#', '.##.#', '#..##', '#...#', '#...#', '.####')
glyph('e', '.....', '.....', '.###.', '#...#', '#####', '#....', '.###.')
glyph('f', '..##.', '.#..#', '.#...', '###..', '.#...', '.#...', '.#...')
glyph('g', '.....', '.....', '.####', '#...#', '#...#', '#...#', '.####', '....#', '.###.')
glyph('h', '#....', '#....', '#.##.', '##..#', '#...#', '#...#', '#...#')
glyph('i', '..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.')
glyph('j', '...#.', '.....', '..##.', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..')
glyph('k', '#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.')
glyph('l', '.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.')
glyph('m', '.....', '.....', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#...#')
glyph('n', '.....', '.....', '#.##.', '##..#', '#...#', '#...#', '#...#')
glyph('o', '.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.')
glyph('p', '.....', '.....', '####.', '#...#', '#...#', '#...#', '####.', '#....', '#....')
glyph('q', '.....', '.....', '.####', '#...#', '#...#', '#...#', '.####', '....#', '....#')
glyph('r', '.....', '.....', '#.##.', '##..#', '#....', '#....', '#....')
glyph('s', '.....', '.....', '.####', '#....', '.###.', '....#', '####.')
glyph('t', '.#...', '.#...', '###..', '.#...', '.#...', '.#..#', '..##.')
glyph('u', '.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#')
glyph('v', '.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..')
glyph('w', '.....', '.....', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.')
glyph('x', '.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#')
glyph('y', '.....', '.....', '#...#', '#...#', '#...#', '#...#', '.####', '....#', '.###.')
glyph('z', '.....', '.....', '#####', '...#.', '..#..', '.#...', '#####')
glyph('{', '...#.', '..#..', '..#..', '.#...', '..#..', '..#..', '...#.')
glyph('|', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..')
glyph('}', '.#...', '..#..', '..#..', '...#.', '..#..', '..#..', '.#...')
glyph('~', '.....', '.....', '.#...', '#.#.#', '...#.')
# punctuation and symbols the lessons use
glyph('·', '.....', '.....', '.....', '..#..')
glyph('×', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....')
glyph('→', '.....', '..#..', '...#.', '#####', '...#.', '..#..', '.....')
glyph('←', '.....', '..#..', '.#...', '#####', '.#...', '..#..', '.....')
glyph('↔', '.....', '.#.#.', '#...#', '#####', '#...#', '.#.#.', '.....')
glyph('≈', '.....', '.##.#', '#..#.', '.....', '.##.#', '#..#.', '.....')
glyph('–', '.....', '.....', '.....', '#####')
glyph('—', '.....', '.....', '.....', '#####')
glyph('−', '.....', '.....', '.....', '#####')
glyph('…', '.....', '.....', '.....', '.....', '.....', '.....', '#.#.#')
glyph('€', '..###', '.#...', '####.', '.#...', '####.', '.#...', '..###')
glyph('°', '.##..', '#..#.', '.##..')
glyph('“', '.#.#.', '.#.#.')
glyph('”', '.#.#.', '.#.#.')
glyph('„', '.....', '.....', '.....', '.....', '.....', '.#.#.', '.#.#.')
glyph('‘', '..#..', '..#..')
glyph('’', '..#..', '..#..')
glyph('«', '.....', '..#.#', '.#.#.', '#.#..', '.#.#.', '..#.#', '.....')
glyph('»', '.....', '#.#..', '.#.#.', '..#.#', '.#.#.', '#.#..', '.....')
glyph('¿', '..#..', '.....', '..#..', '.#...', '#....', '#...#', '.###.')
glyph('¡', '..#..', '.....', '..#..', '..#..', '..#..', '..#..', '..#..')
glyph('ß', '.##..', '#..#.', '#..#.', '#.#..', '#..#.', '#..#.', '#.##.')
glyph('✓', '.....', '....#', '...#.', '#.#..', '.#...', '.....', '.....')
glyph('≥', '.#...', '..#..', '...#.', '..#..', '.#...', '.....', '#####')
glyph('≤', '...#.', '..#..', '.#...', '..#..', '...#.', '.....', '#####')
glyph('±', '..#..', '..#..', '#####', '..#..', '..#..', '.....', '#####')
glyph('§', '.####', '#....', '.###.', '#...#', '.###.', '....#', '####.')
glyph('º', '.##..', '#..#.', '.##..', '.....', '####.')
glyph('ª', '.##..', '..##.', '.###.', '.....', '####.')

# accented letters: lowercase accents use rows 0-1 above x-height; capitals use one row above the cap height
ACC_LOW = {'acute': ['...#.', '..#..'], 'grave': ['.#...', '..#..'], 'circ': ['..#..', '.#.#.'],
           'tilde': ['.##.#', '#..#.'], 'diaer': ['.#.#.', '.....']}
ACC_CAP = {'acute': '...#.', 'grave': '.#...', 'circ': '.#.#.', 'tilde': '.##.#', 'diaer': '.#.#.'}
DOTLESS_I = ['.....', '.....', '.##..', '..#..', '..#..', '..#..', '.###.']
ACCENTED = {
    'á': ('a', 'acute'), 'é': ('e', 'acute'), 'í': ('ı', 'acute'), 'ó': ('o', 'acute'), 'ú': ('u', 'acute'),
    'à': ('a', 'grave'), 'è': ('e', 'grave'), 'ì': ('ı', 'grave'), 'ò': ('o', 'grave'), 'ù': ('u', 'grave'),
    'â': ('a', 'circ'), 'ê': ('e', 'circ'), 'î': ('ı', 'circ'), 'ô': ('o', 'circ'), 'û': ('u', 'circ'),
    'ã': ('a', 'tilde'), 'õ': ('o', 'tilde'), 'ñ': ('n', 'tilde'),
    'ä': ('a', 'diaer'), 'ë': ('e', 'diaer'), 'ï': ('ı', 'diaer'), 'ö': ('o', 'diaer'), 'ü': ('u', 'diaer'),
    'Á': ('A', 'acute'), 'É': ('E', 'acute'), 'Í': ('I', 'acute'), 'Ó': ('O', 'acute'), 'Ú': ('U', 'acute'),
    'À': ('A', 'grave'), 'È': ('E', 'grave'), 'Ò': ('O', 'grave'), 'Ù': ('U', 'grave'),
    'Â': ('A', 'circ'), 'Ê': ('E', 'circ'), 'Ô': ('O', 'circ'),
    'Ã': ('A', 'tilde'), 'Õ': ('O', 'tilde'), 'Ñ': ('N', 'tilde'),
    'Ä': ('A', 'diaer'), 'Ö': ('O', 'diaer'), 'Ü': ('U', 'diaer'),
}
G['ı'] = DOTLESS_I
for ch, (base, acc) in ACCENTED.items():
    rows = list(G[base]) + ['.....'] * (7 - len(G[base]))
    if base.islower() or base == 'ı':
        rows[0], rows[1] = ACC_LOW[acc]
        G[ch] = rows
    else:
        G[ch] = [('ABOVE', ACC_CAP[acc])] + rows
G['ç'] = list(G['c']) + ['..#..', '.##..']
G['Ç'] = list(G['C']) + ['..#..', '.##..']


def rects(rows):
    """Pixel rows -> merged rectangles (x0, y0, x1, y1) in font units, y up."""
    above = None
    if rows and isinstance(rows[0], tuple):
        above, rows = rows[0][1], rows[1:]
    spans = []                                     # (row, c0, c1)
    for r, line in enumerate(rows):
        c = 0
        while c < len(line):
            if line[c] == '#':
                c0 = c
                while c < len(line) and line[c] == '#': c += 1
                spans.append((r, c0, c))
            else:
                c += 1
    if above:
        c = 0
        while c < len(above):
            if above[c] == '#':
                c0 = c
                while c < len(above) and above[c] == '#': c += 1
                spans.append((-2, c0, c))      # two rows up: one empty row keeps it off the capital
            else:
                c += 1
    # merge identical spans in consecutive rows into taller rectangles
    spans.sort(key=lambda s: (s[1], s[2], s[0]))
    out = []
    for r, c0, c1 in spans:
        if out and out[-1][1] == c0 and out[-1][2] == c1 and out[-1][3] == r - 1:
            out[-1][3] = r
        else:
            out.append([r, c0, c1, r])
    res = []
    for r0, c0, c1, r1 in out:
        x0, x1 = c0 * PX, c1 * PX
        top, bottom = (7 - r0) * PX, (6 - r1) * PX
        res.append((x0, bottom, x1, top))
    return res


def build():
    chars = sorted(G.keys(), key=ord)
    names = ['.notdef'] + chars
    glyphs = [[(0, 0, 5 * PX, 7 * PX)]]            # .notdef: a solid block
    for ch in chars:
        glyphs.append(rects(G[ch]))

    glyf, loca = b'', []
    max_pts = max_ctr = 0
    bbox_all = [0, 0, 0, 0]
    lsbs = []
    for rs in glyphs:
        loca.append(len(glyf))
        if not rs:
            lsbs.append(0)
            continue
        xmin = min(r[0] for r in rs); ymin = min(r[1] for r in rs)
        xmax = max(r[2] for r in rs); ymax = max(r[3] for r in rs)
        bbox_all = [min(bbox_all[0], xmin), min(bbox_all[1], ymin), max(bbox_all[2], xmax), max(bbox_all[3], ymax)]
        lsbs.append(xmin)
        pts = []
        ends = []
        for x0, y0, x1, y1 in rs:                  # clockwise: up the left, across the top, down the right
            pts += [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]
            ends.append(len(pts) - 1)
        max_pts = max(max_pts, len(pts)); max_ctr = max(max_ctr, len(rs))
        data = struct.pack('>hhhhh', len(rs), xmin, ymin, xmax, ymax)
        data += b''.join(struct.pack('>H', e) for e in ends)
        data += struct.pack('>H', 0)               # no instructions
        data += bytes([1]) * len(pts)              # on-curve, 16-bit deltas
        px = py = 0
        xs = ys = b''
        for x, y in pts:
            xs += struct.pack('>h', x - px); ys += struct.pack('>h', y - py); px, py = x, y
        data += xs + ys
        data += b'\0' * ((4 - len(data) % 4) % 4)
        glyf += data
    loca.append(len(glyf))
    n = len(glyphs)

    head = struct.pack('>IIIIHHqqhhhhHHhhh', 0x00010000, 0x00010000, 0, 0x5F0F3CF5, 0x000B, EM,
                       STAMP, STAMP, bbox_all[0], bbox_all[1], bbox_all[2], bbox_all[3],
                       0, 8, 2, 1, 0)
    hhea = struct.pack('>IhhhHhhhhhhhhhhhH', 0x00010000, ASC, -DESC, 0, ADV, min(lsbs), 0, bbox_all[2], 1, 0, 0,
                       0, 0, 0, 0, 0, n)
    maxp = struct.pack('>IHHHHHHHHHHHHHH', 0x00010000, n, max_pts, max_ctr, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)
    hmtx = b''.join(struct.pack('>Hh', ADV, l) for l in lsbs)
    loca_t = b''.join(struct.pack('>I', o) for o in loca)
    codes = [ord(c) for c in chars]
    os2 = struct.pack('>HhHHHhhhhhhhhhhh', 4, ADV, 400, 5, 0, 650, 700, 0, 140, 650, 700, 0, 480, 128, 4 * PX, 0)
    os2 += bytes([2, 0, 6, 9, 0, 9, 0, 0, 0, 0])   # panose: monospaced
    os2 += struct.pack('>IIII', 0x00000003, 0, 0, 0)  # Basic Latin, Latin-1 Supplement
    os2 += b'NONE'
    os2 += struct.pack('>HHHhhhHHII', 0x0040, min(codes), min(max(codes), 0xFFFF), ASC, -DESC, 0, ASC, DESC, 1, 0)
    os2 += struct.pack('>hhHHH', 5 * PX, 7 * PX, 0, 32, 0)
    assert len(os2) == 96, len(os2)
    # cmap format 4: one segment per run of consecutive code points
    segs = []
    gid = {c: i + 1 for i, c in enumerate(chars)}
    i = 0
    while i < len(codes):
        j = i
        while j + 1 < len(codes) and codes[j + 1] == codes[j] + 1: j += 1
        segs.append((codes[i], codes[j], (gid[chr(codes[i])] - codes[i]) & 0xFFFF))
        i = j + 1
    segs.append((0xFFFF, 0xFFFF, 1))
    sc = len(segs)
    sr = 2 * (1 << (sc.bit_length() - 1)); es = sr.bit_length() - 2; rs_ = 2 * sc - sr
    sub = struct.pack('>HHHHHHH', 4, 0, 0, 2 * sc, sr, es, rs_)
    sub += b''.join(struct.pack('>H', s[1]) for s in segs) + b'\0\0'
    sub += b''.join(struct.pack('>H', s[0]) for s in segs)
    sub += b''.join(struct.pack('>H', s[2]) for s in segs)
    sub += b''.join(struct.pack('>H', 0) for s in segs)
    sub = sub[:2] + struct.pack('>H', len(sub)) + sub[4:]
    cmap = struct.pack('>HHHHI', 0, 1, 3, 1, 12) + sub
    names_ = {1: 'Field Pixel', 2: 'Regular', 3: 'Field Pixel Regular 1.0', 4: 'Field Pixel Regular',
              5: 'Version 1.0', 6: 'FieldPixel-Regular'}
    recs, strs = b'', b''
    for nid, s in names_.items():
        e = s.encode('utf-16-be')
        recs += struct.pack('>HHHHHH', 3, 1, 0x409, nid, len(e), len(strs)); strs += e
    name = struct.pack('>HHH', 0, len(names_), 6 + 12 * len(names_)) + recs + strs
    post = struct.pack('>IIhhIIIII', 0x00030000, 0, -PX, PX, 1, 0, 0, 0, 0)

    tables = {b'OS/2': os2, b'cmap': cmap, b'glyf': glyf, b'head': head, b'hhea': hhea, b'hmtx': hmtx,
              b'loca': loca_t, b'maxp': maxp, b'name': name, b'post': post}
    def checksum(b):
        b = b + b'\0' * ((4 - len(b) % 4) % 4)
        return sum(struct.unpack('>%dI' % (len(b) // 4), b)) & 0xFFFFFFFF
    tags = sorted(tables)
    nt = len(tags); sr2 = 16 * (1 << (nt.bit_length() - 1)); es2 = (1 << (nt.bit_length() - 1)).bit_length() - 1
    hdr = struct.pack('>IHHHH', 0x00010000, nt, sr2, es2, nt * 16 - sr2)
    off = 12 + 16 * nt
    dirs, body = b'', b''
    head_off = 0
    for t in tags:
        d = tables[t]
        if t == b'head': head_off = off
        dirs += struct.pack('>4sIII', t, checksum(d), off, len(d))
        pad = d + b'\0' * ((4 - len(d) % 4) % 4)
        body += pad; off += len(pad)
    font = bytearray(hdr + dirs + body)
    adj = (0xB1B0AFBA - checksum(bytes(font))) & 0xFFFFFFFF
    font[head_off + 8:head_off + 12] = struct.pack('>I', adj)
    return bytes(font), len(chars)


if __name__ == '__main__':
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    font, count = build()
    css = ('/* Field Pixel: a 5x7 pixel font drawn for this app (scripts/make_pixel_font.py). Used by the 8-bit theme. */\n'
           "@font-face { font-family: 'Field Pixel'; font-display: block; "
           "src: url(data:font/ttf;base64," + base64.b64encode(font).decode() + ") format('truetype'); }\n")
    os.makedirs(os.path.join(root, 'assets'), exist_ok=True)
    with open(os.path.join(root, 'assets', 'pixel-font.css'), 'w') as f:
        f.write(css)
    print(f'{count} glyphs, {len(font)} bytes -> assets/pixel-font.css')
