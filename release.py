# Yayın öncesi çalıştırılır: sürüm numarasını artırır, telefonlar eski dosyaları kullanmasın.
import re, sys
n = int(sys.argv[1])
h = open('index.html', encoding='utf8').read()
open('index.html', 'w', encoding='utf8').write(re.sub(r'(src|href)="([a-z0-9]+\.(?:js|css))(?:\?v=\d+)?"', rf'\1="\2?v={n}"', h))
w = open('sw.js', encoding='utf8').read()
open('sw.js', 'w', encoding='utf8').write(re.sub(r"flowerdoku-\d+", f'flowerdoku-{n}', w))
