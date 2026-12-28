#!/bin/bash
# shots.sh <deck.pptx> <outdir> [cols]   renders slides to contact sheets of 6 for visual review
set -e
d=$(mktemp -d); mkdir -p "$2"; rm -f "$2"/*.jpg
HOME=$d soffice --headless -env:UserInstallation=file://$d/lo --convert-to pdf --outdir $d "$1" >/dev/null 2>&1
pdftoppm -jpeg -r 72 $d/*.pdf $d/s 2>/dev/null
python3 - "$d" "$2" <<'PY'
import sys,glob
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'/s-*.jpg'))
for i in range(0,len(fs),6):
    im=[Image.open(f) for f in fs[i:i+6]]; w,h=im[0].size
    S=Image.new('RGB',(2*w+8,3*h+16),'#888')
    for j,m in enumerate(im): S.paste(m,((j%2)*(w+8),(j//2)*(h+8)))
    S.save(f"{sys.argv[2]}/sheet-{i//6+1:02d}.jpg",quality=85)
print(len(fs),'slides rendered to',sys.argv[2])
PY
rm -rf $d
