"""Bake the Hội Làng surface library. Run blender -b -t 3 -P scripts/festival_sculpt.py.
All source dimensions in rest-pose metres (+Y up, +Z forward). The artist scene
uses Z up. Packed vertices store position, normal and linear colour multipliers.
"""
import base64
import math
import struct
from pathlib import Path
from math import sin, cos, pi, exp
import bpy
import bmesh

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[1] / 'src/components/models3d/mesh/festival.b64'
objects = []
data = bytearray()
verts, polygons = [], []

def rings(rows, n=36, axis='y'):
    start = len(verts)
    for i, row in enumerate(rows):
        y, width, depth, z, x = (*row, 0, 0)[:5]
        for j in range(n):
            a = j*2*pi/n
            p = (x+width*sin(a), y, z+depth*cos(a))
            verts.append(p if axis=='y' else (p[0],p[2],p[1]))
            k, l = start+i*n+j, start+i*n+(j+1)%n
            if i:
                polygons.append((k-n,l-n,l,k))
    polygons.append(tuple(reversed(range(start,start+n))))
    polygons.append(tuple(range(len(verts)-n,len(verts))))

def oval(x,y,z,w,h,d):
    rings([(y+h*sin(i*pi/20),w*cos(i*pi/20),d*cos(i*pi/20),z,x) for i in range(-10,11)],24)

def mod(obj,kind,**options):
    m = obj.modifiers.new(kind,kind)
    for k,v in options.items():
        setattr(m,k,v)
    bpy.ops.object.modifier_apply(modifier=m.name)

def gauss(x,y,w,h):
    return exp(-((x/w)**2+(y/h)**2))

def bake(name, high, low, sculpt=None, union=0, bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],polygons)
    mesh.update()
    verts.clear()
    polygons.clear()
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(mesh)
    bm.free()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    if union:
        mesh.remesh_voxel_size=union
        bpy.ops.object.voxel_remesh()
        mod(obj,'SMOOTH',iterations=7,factor=.76)
    else:
        if bevel:
            mod(obj,'BEVEL',width=bevel,segments=4)
        mod(obj,'SUBSURF',levels=2)
    if sculpt:
        for v in obj.data.vertices:
            sculpt(v.co)
    mod(obj,'TRIANGULATE')
    master=obj.data
    for lod, budget in enumerate([low,high]):
        obj.data=master.copy()
        if len(master.polygons)>budget:
            mod(obj,'DECIMATE',ratio=budget/len(master.polygons),use_collapse_triangulate=True)
        m=obj.data
        m.update()
        m.calc_loop_triangles()
        data.extend(struct.pack('<16sHH',name.encode(),len(m.vertices),len(m.loop_triangles)))
        for v in m.vertices:
            x,y,z=v.co
            light=1.
            if name.startswith('face') and z>.085:
                shade=.44*gauss(abs(x)-.108,y-.027,.073,.038)+.21*gauss(x,y+.077,.049,.018)
                blush=.39*gauss(abs(x)-.158,y+.057,.074,.042)
                light-=shade+.14*gauss(x,y+.196,.17,.039)
                rgb=(light+blush*.35,light-blush,light-blush*.83)
            else:
                if name in ('arm','sleeve','leg','hoof'):
                    light-=.21*gauss(z,y+.27,.14,.035)
                if name in ('gown','jacket','coat'):
                    light-=.26*gauss(x,y-.053,.39,.053)
                rgb=(light,light,light)
            data.extend(struct.pack('<3h3b3B',*[round(a*16000) for a in v.co],
                                    *[round(a*127) for a in v.normal],*[round(a*200) for a in rgb]))
        for f in m.loop_triangles:
            data.extend(struct.pack('<3H',*f.vertices))
        if lod==0:
            obj.data=master
            bpy.data.meshes.remove(m)
    obj.select_set(False)
    objects.append(obj)

# Taper and jaw are independent of width. Nose and cheeks share the facial mesh.
for kind,jaw,bridge,chin in [('faceSilk',.65,.037,-.245),('faceSun',.83,.032,-.237),
                            ('faceIron',.93,.054,-.263),('faceSage',.77,.052,-.249)]:
    rings([(chin,.048,.07,.092),(-.218,.149*jaw,.149,.064),(-.164,.279*jaw,.213,.034),
           (-.098,.257,.244,.017),(-.035,.294,.254,.008),(.048,.294,.257,0),
           (.136,.283,.251,-.006),(.211,.254,.218,-.026),(.263,.166,.175,-.04),(.29,.044,.05,-.04)],64)
    def features(v):
        if v.z<.08: return
        x,y=abs(v.x),v.y
        v.z+=(bridge*gauss(x,y+.036,.036,.039)+.021*gauss(x,y-.003,.026,.074)
             +.014*gauss(x-.033,y+.047,.019,.018)-.012*gauss(x-.104,y-.019,.067,.041)
             +.014*gauss(x-.133,y+.056,.062,.042)+.016*gauss(x-.104,y-.071,.091,.027)
             +.011*gauss(x,y+.105,.065,.022)+.014*gauss(x,y+.176,.078,.037))
    bake(kind,1800,428,features)

# Sleeves, unclothed arms and trousers span two bones without separate elbow balls.
for name,radii in [
    ('arm',[.049,.112,.121,.103,.108,.089,.081,.088,.092,.08,.062,.061]),
    ('sleeve',[.048,.103,.126,.112,.119,.104,.098,.11,.125,.133,.14,.14]),
    ('leg',[.057,.115,.134,.134,.132,.107,.104,.098,.104,.093,.073,.073]),
    ('hoof',[.053,.109,.133,.124,.108,.078,.07,.08,.076,.065,.056,.062])]:
    ys=[.078,.041,-.022,-.09,-.163,-.219,-.271,-.302,-.354,-.401,-.471,-.527]
    rings([(y,r,r*(1.18 if name=='hoof' else 1.04),.016*sin(y*13)) for y,r in zip(ys,radii)],24)
    def flex(v):
        x,y,z=v
        if name in ('sleeve','leg'):
            a=math.atan2(x,z)
            f=1+.045*cos(7*a+4*y)+.04*cos(48*y+3*a)*exp(-((y+.26)/.104)**2)
            v.x*=f
            v.z*=f
        if name=='arm' and z>.03:
            v.z+=.021*gauss(x,y+.145,.073,.067)
    bake(name,484,148,flex)

# Rounded knuckles with one folded thumb.
oval(0,-.011,0,.076,.079,.068)
oval(-.052,.014,.037,.041,.051,.039)
for i in range(4):
    oval(.006,-.06+.034*i,.053,.063,.022,.034)
bake('grasp',590,118,union=.005)
for name,w in [('coat',.23),('jacket',.176),('belly',.298),('titan',.311)]:
    wide=name=='belly'
    rings([(-.091,.174,.126),(.012,w*.847,w*.69),(.128,w,w*.85,.019),
           (.233,w,w*.863,.015),(.375,.25,.191),(.424,.248,.16),
           (.468,.219,.124),(.509,.125,.104),(.538,.11,.098),(.597,.095,.088)],36)
    if wide:
        oval(0,.155,.019,.299,.264,.261)
    def shirt(v):
        x,y,z=v
        if not wide:
            a=math.atan2(z,x)
            f=.008*sin(a*7+y*9)*exp(-((y-.212)/.125)**2)
            v.x+=f*cos(a)
            v.z+=f*sin(a)
    if name=='titan':
        for s in [-1,1]:
            oval(s*.109,.349,.12,.138,.119,.107)
            for i in range(2):
                oval(s*.061,.193-.089*i,.197,.077,.067,.048)
    bake(name,1150,278,shirt if name in ('coat','jacket') else None,.009 if name in ('belly','titan') else 0)
rings([(-1,.984,.799,-.02),(-.964,.997,.804,-.02),(-.7,.908,.728,-.018),
       (-.32,.779,.623,-.011),(-.08,.676,.555),(.085,.617,.502),(.123,.52,.46)],48)
def pleats(v):
    a=math.atan2(v.x,v.z/.81)
    fold=.049*cos(12*a+.51*v.y)+.013*sin(24*a+v.y)
    f=1+fold*min(1,-v.y*2.5)*min(1,(v.y+1)*14)
    v.x*=f
    v.z*=f
bake('gown',1000,286,pleats)
# Body silhouettes for the nine animal champions.
for name,w,dz in [('stallion',.26,.35),('lion',.326,.267),('ox',.363,.35)]:
    oval(0,.015,0,w*.943,w*1.034,.535)
    oval(0,.068,dz,w,w*1.14,w*1.13)
    oval(0,.006,-dz,w,w*1.024,w)
    if name=='stallion':
        rings([(0,.267,.23,.223),(.175,.231,.247,.33),(.373,.156,.181,.379),
               (.551,.175,.186,.441),(.635,.146,.159,.487)])
    if name=='ox': oval(0,.231,.132,.28,.246,.284)
    bake(name,1540,416,union=.013)
oval(0,0,0,.284,.336,.419)
oval(0,.14,.164,.246,.281,.238)
rings([(.141,.204,.201,.17),(.299,.176,.173,.223),(.426,.124,.127,.249),(.579,.133,.133,.29)])
bake('bird',1290,350,union=.011)
rings([(-.594,.026,.05,0),(-.35,.189,.217,0),(-.09,.272,.34,0),(.128,.284,.352,.011),
       (.337,.221,.261,.018),(.461,.136,.175,.032)],36,'z')
bake('carp',994,308)
oval(0,.024,0,.384,.28,.296)
oval(0,-.101,.105,.382,.177,.267)
for s in (-1,1): oval(s*.178,.177,.145,.139,.158,.135)
bake('toad',1200,382,union=.009)
verts.extend((x*.327,y*.329,z*.251) for x in (-1,1) for y in (-1,1) for z in (-1,1))
polygons.extend([(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])
bake('cake',450,176,bevel=.066)
rings([(-.5,.951,.951),(-.485,1,1),(-.417,.99,.99),(-.3,.942,.942),(.21,.921,.921),
       (.313,.949,.949),(.365,1.084,1.084),(.453,1.039,1.039),(.5,1,1)],32)
bake('reed',340,122)
out.write_bytes(base64.b64encode(data))
print(len(objects),'Blender sculpts',len(data),'bytes')
