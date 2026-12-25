"""blender -b -t 2 -P scripts/sculpt.py. Y is up in the game's rest pose."""
import bpy, bmesh, math, json, struct, base64
from pathlib import Path
from math import sin,cos,pi,exp
from mathutils import Vector
dst=Path(__file__).resolve().parents[1]/'src/components/models3d/mesh'
bpy.ops.wm.read_factory_settings(use_empty=True)
verts=[]; faces=[]
def lathe(rows,side=1):
    n=48; start=len(verts)
    for j,row in enumerate(rows):
        y,w,d,z,x,p=(list(row)+[0,0,0,0,0,0])[:6]
        for i in range(n):
            a=i*2*pi/n
            c=cos(a)
            verts.append((x*side+w*sin(a),y,z+d*(c if c<0 else c**(p or 1))))
            l=start+j*n+i;r=start+j*n+(i+1)%n
            if j:faces.append([l-n,r-n,r,l])
    faces.append(list(reversed(range(start,start+n))))
    faces.append(list(range(len(verts)-n,len(verts))))
def muscle(x,y,z,w,h,d,angle=0):
    a=len(verts)
    lathe([(sin(i*pi/20)*h,cos(i*pi/20)*w,cos(i*pi/20)*d) for i in range(-10,11)])
    for i in range(a,len(verts)):
        u,v,b=verts[i]
        verts[i]=(x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),z+b)
lathe([(-1.5,.85,.68),(-1,1.68,1.095),(.38,1.56,1.15),(1.17,1.429,.996),(1.9,1.504,1.031),(2.6,1.72,1.111),(3.37,2.094,1.271),(4.2,2.244,1.278),(4.76,2.179,1.11),(5.08,1.646,.947),(5.4,.979,.781),(5.69,.741,.649),(6.24,.665,.647,.018)])
lathe([(5.51,.31,.383,.68),(5.64,.592,.553,.586,0,.59),(5.94,.843,.791,.397,0,.55),(6.275,.956,.894,.313,0,.52),(6.57,1.006,.955,.294,0,.57),(6.86,1.014,.943,.284,0,.586),(7.12,1.034,.999,.259,0,.563),(7.64,1,.94,.273),(8.02,.718,.735,.239),(8.18,.199,.28,.208)])
for s in (-1,1):
    muscle(s*1.027,6.531,.311,.214,.365,.159,-s*.286)
    muscle(s*1.33,4.905,-.082,1.233,.482,.797,-s*.301)
    muscle(s*2.21,4.419,.046,.892,.959,.902,s*.416)
    muscle(s*2.983,3.661,.072,.753,1.571,.711,s*.719)
    muscle(s*3.038,3.645,.367,.603,1.046,.536,s*.696)
    muscle(s*3.186,3.591,-.27,.594,1.136,.574,s*.668)
    lathe([(.18,.389,.41,.079,3.705),(.972,.476,.457,.078,3.728),(2.01,.68,.665,.09,3.709),(2.63,.615,.574,.079,3.681),(2.97,.567,.545,.04,3.612),(3.267,.377,.391,.03,3.431)],s)
    muscle(s*3.705,.333,.076,.525,.598,.511)
    for j in range(4):muscle(s*3.82,.742-.26*j,.462,.391,.159,.216,s*.064)
    muscle(s*3.39,.554,.555,.236,.34,.217,s*.553)
    lathe([(-7.72,.49,.54,0,1.02),(-6.64,.571,.542,-.026,1.02),(-5.43,.706,.727,-.139,1.02),(-4.45,.69,.732,.064,1.02),(-4,.747,.798,.124,1.02),(-3.52,.763,.781,0,1.02),(-2.64,.93,.969,.086,1.041),(-1.98,.967,1.053,.062,1.037),(-1.01,.94,1.021,-.041,.971),(-.467,.819,.872,0,.93),(.118,.592,.671,0,.862)],s)
mesh=bpy.data.meshes.new('Tản Viên')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Thân Sơn Tinh',mesh)
bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj;obj.select_set(True)
mesh.remesh_voxel_size=.047
bpy.ops.object.voxel_remesh()
def mod(kind,**kw):
    m=obj.modifiers.new(kind,kind)
    for k,v in kw.items():setattr(m,k,v)
    bpy.ops.object.modifier_apply(modifier=m.name)
mod('SMOOTH',factor=.81,iterations=13)
mesh=obj.data
def smooth(a,b,x):
    t=min(1,max(0,(x-a)/(b-a)))
    return t*t*(3-2*t)
def g(x,y,w,h):return exp(-((x/w)**2+(y/h)**2))
for v in mesh.vertices:
    X,Y,Z=v.co;x=abs(X)
    if Y>5.49 and Z>.616:
        y=Y-5.53
        # Cheek plane, tear trough, glabella, nasal bridge, alae, lips and chin.
        z=.096*g(x-.561,y-.976,.347,.197)-.116*g(x-.461,y-1.283,.325,.154)
        z+=.083*g(x-.421,y-1.54-.19*(x-.38),.419,.108)
        z+=.228*g(x,y-1.084,.123,.436)+.194*g(x,y-.89,.161,.139)
        z+=.126*g(x-.143,y-.822,.091,.082)-.036*g(x,y-.684,.061,.126)
        z+=.049*g(x,y-.526,.362,.127)+.083*g(x,y-.322,.314,.069)+.091*g(x,y-.155,.396,.116)
        v.co.z+=z*smooth(.616,.961,Z)*smooth(5.49,5.682,Y)
    elif 1.04<Y<5.69 and x<2.479:
        # Pectoral fibres and the costal arch fade into the deltoids.
        f=smooth(1.04,1.426,Y)*smooth(2.479,1.824,x)
        if Z>0:
            z=.396*exp(-((x-.97)/1.037)**4-((Y-3.984-.145*x)/.726)**4)*smooth(.005,.346,x)
            z-=.052*g(x,Y-3.94,.085,.94)
            z+=.086*g(x-.964,Y-4.803-.122*x,.721,.098)
            z+=.078*g(x-.48,Y-5.29,.181,.474)
            for i in range(3):
                z+=.232*g(x-.441,Y-3.041+i*.677-.121*x,.404,.401)
                z+=.101*g(x-1.288+i*.113,Y-3.05+i*.496-.465*(x-1.14),.274,.176)
            v.co.z+=f*z*smooth(.322,.914,Z)
        else:
            v.co.z-=f*(.224*g(x-.895,Y-4.196,.867,.984)-.099*g(x,Y-3.48,.161,1.326))
mesh.update()
mod('TRIANGULATE')
original=obj.data.copy()
for label,tris in [('close',23500),('board',5250),('battle',2680)]:
    obj.data=original.copy()
    mod('DECIMATE',ratio=tris/len(obj.data.polygons),use_collapse_triangulate=True)
    mesh=obj.data
    mesh.update()
    # Two weights per vertex, blended at shoulders, neck, knees, hips and elbows.
    points=[]; normals=[]; colors=[]; joints=[]; weights=[]
    for v in mesh.vertices:
        X,y,z=v.co; x=abs(X); s=3 if X>0 else 0
        i=j=0; w=0
        c=[.57,.209,.092]
        if y>5.32 and x<1.67:
            j=2;w=smooth(5.354,5.94,y+max(0,z-.4)*.548)
            a=y-5.53
            if z>.82:
                shadow=.42*g(x-.466,a-1.281,.399,.192)+.31*g(x,a-.761,.232,.063)
                beard=(1-smooth(.067,.263,a-.401*x**2))*.86*smooth(.83,1.025,z)
                blush=g(x-.586,a-.982,.281,.208)
                c=[(u*(1-shadow)+b*blush)*(1-beard) for u,b in zip(c,[.057,-.012,-.01])]
        elif x>1.702 and y>.0 or x>3 and y>-.4:
            i=4+s;j=i+1
            w=smooth(-.612,.613,(x-3.705)*.39+(2.873-y))
            if y<1.22:i=j;j+=1;w=smooth(1.161,.364,y)
            elif x<2.94 and y>1.22:
                i=0;j=4+s;w=smooth(1.702+.82*smooth(4.36,2.81,y),2.94,x)
        elif y<0:
            i=13+s;j=i+1;w=smooth(-3.29,-4.67,y)
            if y>-1.86:i=0;j=13+s;w=smooth(0,-1.86,y)
            c=[.013,.036,.049]
        points.extend(v.co);normals.extend(v.normal);colors.extend(c)
        joints.extend((i,j,0,0));weights.extend((1-w,w,0,0))
    indices=[i for poly in mesh.polygons for i in poly.vertices]
    offsets=[(0,0,0)]*19
    offsets[2]=(0,5.53,.28)
    for k,s in enumerate([-1,1]):
        offsets[4+3*k:7+3*k]=[(s*2.138,4.664,.1),(s*3.705,2.873,.079),(s*3.705,.333,.079)]
        offsets[13+3*k:16+3*k]=[(s*1.02,.021,0),(s*1.02,-4.05,0),(s*1.02,-7.49,0)]
    # glTF with identity rotation at bind, in the same joint order as the renderer.
    binary=bytearray();views=[];access=[]
    def field(values,fmt,dim,kind):
        raw=struct.pack('<'+str(len(values))+fmt,*values)
        views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(raw)))
        binary.extend(raw);binary.extend(bytes(-len(binary)%4))
        access.append(dict(bufferView=len(views)-1,componentType={'f':5126,'H':5123,'B':5121}[fmt],count=len(values)//dim,type=kind))
        return len(access)-1
    attrs=dict(POSITION=field(points,'f',3,'VEC3'),NORMAL=field(normals,'f',3,'VEC3'),COLOR_0=field(colors,'f',3,'VEC3'),JOINTS_0=field(joints,'B',4,'VEC4'),WEIGHTS_0=field(weights,'f',4,'VEC4'))
    access[0].update(min=[min(points[k::3]) for k in range(3)],max=[max(points[k::3]) for k in range(3)])
    prim=dict(attributes=attrs,indices=field(indices,'H',1,'SCALAR'))
    matrices=field([a for x,y,z in offsets for a in (1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1)],'f',16,'MAT4')
    nodes=[dict(name='joint_'+str(i),translation=o) for i,o in enumerate(offsets)]
    nodes[0]['children']=list(range(1,19))
    nodes.append(dict(mesh=0,skin=0,name='Tan Vien'))
    gltf=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0,19])],nodes=nodes,skins=[dict(inverseBindMatrices=matrices,joints=list(range(19)))],meshes=[dict(primitives=[prim])],buffers=[dict(byteLength=len(binary))],bufferViews=views,accessors=access)
    text=json.dumps(gltf,separators=(',',':')).encode();text+=b' '*(-len(text)%4)
    glb=struct.pack('<4s4I',b'glTF',2,len(binary)+len(text)+28,len(text),0x4e4f534a)+text+struct.pack('<II',len(binary),0x004e4942)+binary
    (dst/(label+'.glb.b64')).write_bytes(base64.b64encode(glb))
    print(label,len(points)//3,len(indices)//3)
