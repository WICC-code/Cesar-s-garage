"""Rebuilds the kenney-data block in index.html from Kenney's kits (CC0, kenney.nl).

Unzip the kits into one folder (Car Kit, City Kit Commercial, City Kit Suburban,
City Kit Roads, plus the Starter-Kit-Racing and Starter-Kit-City-Builder repos from
github.com/KenneyNL), then run:

    python3 tools/kenney/build.py /path/to/kits index.html

Models are repacked without tangents, with quantized normals and UVs
(KHR_mesh_quantization) and without their texture; each kit's colormap is stored once.
For Car Kit vehicles the body's colour swatch is recorded so the game can repaint it.
Needs numpy and Pillow.
"""
import json,base64,sys,os,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from repack import repack
from PIL import Image
K=sys.argv[1].rstrip('/')+'/';S=K
def find(pat):
    g=sorted(glob.glob(K+pat));assert g,pat;return g[0]+'/'
kits={'car':find('*car-kit*')+'Models/GLB format/','com':find('*city-kit-commercial*')+'Models/GLB format/',
 'sub':find('*city-kit-suburban*')+'Models/GLB format/','road':find('*city-kit-roads*')+'Models/GLB format/',
 'race':find('Starter-Kit-Racing*')+'models/','city':find('Starter-Kit-City-Builder*')+'models/'}
sel={
 'car':['hatchback-sports','sedan-sports','suv','truck','race-future','sedan','van','suv-luxury','cone','box','debris-tire'],
 'com':['building-a','building-b','building-c','building-d','building-e','building-f','building-g','building-h','building-i','building-k','building-skyscraper-a','building-skyscraper-b','building-skyscraper-c','building-skyscraper-d','building-skyscraper-e','detail-awning','detail-parasol-a'],
 'sub':['building-type-a','building-type-c','building-type-g','building-type-h','building-type-k','building-type-m','tree-large','tree-small','fence-1x3','planter'],
 'road':['light-curved','light-square','construction-barrier','construction-cone','construction-light','road-sign-warning','traffic-light'],
 'race':[('finish','track-finish'),('forest','decoration-forest'),('tents','decoration-tents')],
 'city':[('trees','grass-trees'),('trees-tall','grass-trees-tall')],
}
def texpath(k):
    d=kits[k];
    for c in ['Textures/colormap.png','colormap.png','Textures/colormap.png']:
        if os.path.exists(d+c): return d+c
    import glob;g=glob.glob(d+'**/colormap.png',recursive=True);return g[0]
out={'tex':{},'models':{}}
for k,lst in sel.items():
    tp=texpath(k);cm=Image.open(tp).convert('RGBA');out['tex'][k]=base64.b64encode(open(tp,'rb').read()).decode()
    for it in lst:
        key,fn=(it,it) if isinstance(it,str) else it
        glb,paint=repack(kits[k]+fn+'.glb',cm if k=='car' else None)
        e={'kit':k,'glb':base64.b64encode(glb).decode()}
        if paint: e['paint']=list(paint)
        out['models'][key]=e
        print(key,len(glb),paint or '')
s=json.dumps(out,separators=(',',':'))
html=open(sys.argv[2],encoding='utf-8').read();tag='<script id="kenney-data" type="application/json">'
i=html.index(tag)+len(tag);j=html.index('</script>',i)
open(sys.argv[2],'w',encoding='utf-8').write(html[:i]+s+html[j:]);print('embedded',len(s),'bytes')
