# Yayın öncesi çalıştırılır: sürüm numarasını artırır, telefonlar yeni hâli hemen alsın.
# Kullanım: python3 release.py 12
import json, re, sys
n = int(sys.argv[1])
def degistir(dosya, *kurallar):
    s = open(dosya, encoding='utf8').read()
    for a, b in kurallar: s, k = re.subn(a, b, s); assert k, a
    open(dosya, 'w', encoding='utf8').write(s)
degistir('index.html', (r'(src|href)="([a-z0-9]+\.(?:js|css))(?:\?v=\d+)?"', rf'\1="\2?v={n}"'), (r'(name="build" content=")\d+', rf'\g<1>{n}'))
degistir('sw.js', (r'flowerdoku-\d+', f'flowerdoku-{n}'))
json.dump({'build': n}, open('version.json', 'w'))
