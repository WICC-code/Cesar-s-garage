import json,struct,base64,sys,math
import numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}
def readglb(path):
    b=open(path,'rb').read();ln=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+ln]);o=20+ln
    bl=struct.unpack('<I',b[o:o+4])[0];return j,b[o+8:o+8+bl]
def acc(j,bin_,i):
    a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];o=bv.get('byteOffset',0)+a.get('byteOffset',0)
    n=NC[a['type']];dt=CT[a['componentType']];st=bv.get('byteStride')
    if st and st!=n*np.dtype(dt).itemsize: raise Exception('stride')
    arr=np.frombuffer(bin_,dtype=dt,count=a['count']*n,offset=o)
    return arr.reshape(-1,n) if n>1 else arr
def repack(path,cm=None):
    j,bin_=readglb(path)
    out=bytearray();views=[];accs=[]
    def add(arr,typ,target,minmax=False,stride=None,norm=False):
        nonlocal out
        while len(out)%4: out+=b'\0'
        data=np.ascontiguousarray(arr).tobytes();views.append({"buffer":0,"byteOffset":len(out),"byteLength":len(data),**({"target":target} if target else {}),**({"byteStride":stride} if stride else {})});out+=data
        ct={np.dtype(np.float32):5126,np.dtype(np.uint16):5123,np.dtype(np.uint32):5125,np.dtype(np.int8):5120}[arr.dtype]
        a={"bufferView":len(views)-1,"componentType":ct,"count":int(arr.shape[0]),"type":typ}
        if norm: a["normalized"]=True
        if minmax: a["min"]=[float(x) for x in arr.min(0)];a["max"]=[float(x) for x in arr.max(0)]
        accs.append(a);return len(accs)-1
    meshes=[];paint={}
    for m in j['meshes']:
        prims=[]
        for p in m['primitives']:
            at=p['attributes'];pos=acc(j,bin_,at['POSITION']).astype(np.float32);nor=acc(j,bin_,at['NORMAL']).astype(np.float32)
            uv=acc(j,bin_,at['TEXCOORD_0']).astype(np.float32);idx=acc(j,bin_,p['indices'])
            # weld identical vertices
            key=np.concatenate([np.round(pos,4),np.round(nor,3),np.round(uv,5)],1)
            uk,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel()
            first=np.zeros(len(uk),dtype=np.int64);first[inv[::-1]]=np.arange(len(inv))[::-1]
            pos,nor,uv=pos[first],nor[first],uv[first];idx=inv[idx]
            idx=idx.astype(np.uint16 if len(pos)<65536 else np.uint32)
            n8=np.zeros((len(nor),4),dtype=np.int8);n8[:,:3]=np.clip(np.round(nor*127),-127,127)
            uok=(uv.min()>=0 and uv.max()<=1)
            na={"POSITION":add(pos,"VEC3",34962,True),"NORMAL":add(n8,"VEC3",34962,stride=4,norm=True),
                "TEXCOORD_0":add(np.round(uv*65535).astype(np.uint16),"VEC2",34962,norm=True) if uok else add(uv,"VEC2",34962)}
            prims.append({"attributes":na,"indices":add(idx,"SCALAR",34963),"material":0})
            if cm is not None and m.get('name')=='body':
                t=idx.reshape(-1,3)
                for tri in t:
                    v=pos[tri];area=np.linalg.norm(np.cross(v[1]-v[0],v[2]-v[0]))/2;u=uv[tri].mean(0)
                    cx,cy=int(u[0]*16)%16,int(u[1]*4)%4;pair=(cx//2,cy)
                    px=cm.getpixel((min(511,int(u[0]*512)),min(511,int(u[1]*512))))[:3]
                    mx,mn=max(px),min(px)
                    if mx-mn<40: continue
                    paint[pair]=paint.get(pair,0)+area
        meshes.append({"name":m.get('name'),"primitives":prims})
    nj={"asset":{"version":"2.0"},"extensionsUsed":["KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],"scene":0,"scenes":j['scenes'],"nodes":j['nodes'],"meshes":meshes,
        "materials":[{"name":"colormap","pbrMetallicRoughness":{"metallicFactor":0,"roughnessFactor":1},"doubleSided":True}],
        "accessors":accs,"bufferViews":views,"buffers":[{"byteLength":len(out)}]}
    js=json.dumps(nj,separators=(',',':')).encode();js+=b' '*((4-len(js)%4)%4)
    while len(out)%4: out+=b'\0'
    glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(out))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(out),0x004E4942)+bytes(out)
    best=max(paint.items(),key=lambda x:x[1])[0] if paint else None
    return glb,best
