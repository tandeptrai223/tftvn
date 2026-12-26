"""Build editable Blender 4.3 armatures and actions from festival_scene.mjs."""
import bpy
from math import pi
from mathutils import Vector, Quaternion
import json, sys
from pathlib import Path

folder, target = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=24
scene.frame_start=1
scene.frame_end=96
for i,name in enumerate(['Đứng nghỉ','Di chuyển','Đánh thường','Tung chiêu']):
    scene.timeline_markers.new(name,frame=i*24+1)
material=bpy.data.materials.new('Màu Hội Làng')
material.use_nodes=True
nodes=material.node_tree.nodes
vc=nodes.new('ShaderNodeVertexColor')
vc.layer_name='Lacquer'
vc.location=(-490,145)
material.node_tree.links.new(vc.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
def triples(arr):
    it=iter(arr)
    return zip(it,it,it)

def make(i,d):
    name=d['name']
    block=bpy.data.collections.new(f'{i+1:02d} · {name}')
    scene.collection.children.link(block)
    bones=d['bones']
    rig=bpy.data.armatures.new(name)
    root=bpy.data.objects.new(name+' · Chuyển động',rig)
    block.objects.link(root)
    bpy.context.view_layer.objects.active=root
    root.select_set(True)
    root.rotation_euler.x=pi/2
    root.scale=(d['scale'],)*3
    # Vertical rows for a front view in the default Z-up workspace.
    root.location=((i%6-2.5)*2.9,0,(2-i//6)*2.65-1)
    rig.display_type='STICK'
    bind=[]
    bpy.ops.object.mode_set(mode='EDIT')
    for bone,parent,offset in bones:
        p=Vector(offset)
        if parent>=0: p+=bind[parent]
        bind.append(p)
        b=rig.edit_bones.new(bone)
        if parent>=0: b.parent=rig.edit_bones[bones[parent][0]]
        b.head=p
        b.tail=p+Vector((0,.117,0))
    bpy.ops.object.mode_set(mode='OBJECT')
    root.select_set(False)
    root.show_in_front=False
    mesh=bpy.data.meshes.new(name)
    points=[Vector(v)+bind[j] for v,j in zip(triples(d['positions']),d['joints'])]
    mesh.from_pydata(points,[],list(triples(d['indices'])))
    mesh.update()
    mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    mesh.normals_split_custom_set_from_vertices(list(triples(d['normals'])))
    colors=mesh.color_attributes.new(name='Lacquer',type='FLOAT_COLOR',domain='POINT')
    colors.data.foreach_set('color',[v for rgb in triples(d['colors']) for v in (*rgb,1.)])
    mesh.materials.append(material)
    actor=bpy.data.objects.new(name,mesh)
    block.objects.link(actor)
    actor.parent=root
    groups=[actor.vertex_groups.new(name=bone[0]) for bone in bones]
    rigid=[[] for _ in bones]
    for v,(primary,code) in enumerate(zip(d['joints'],d['stitch'])):
        child=int(code)
        factor=2*(code-child)
        if not child: rigid[primary].append(v)
        elif factor==1: rigid[child].append(v)
        else:
            groups[primary].add([v],1-factor,'REPLACE')
            groups[child].add([v],factor,'REPLACE')
    for g,indices in zip(groups,rigid):
        if indices:g.add(indices,1.,'REPLACE')
    actor.modifiers.new('Khớp','ARMATURE').object=root
    action=bpy.data.actions.new(name+' · Hội Làng')
    root.animation_data_create().action=action
    for num,(bone,_,_) in enumerate(bones):
        values=[frame[num] for frame in d['frames']]
        for t,row in enumerate(values[1:],1):
            if Quaternion(row[3:7]).dot(Quaternion(values[t-1][3:7]))<0:
                row[3:7]=[-v for v in row[3:7]]
        for part,start,n in [('location',0,3),('rotation_quaternion',3,4),('scale',7,3)]:
            for c in range(n):
                vals=[v[start+c] for v in values]
                if max(vals)-min(vals)<1e-6 and abs(vals[0]-(1 if start+c in (3,7,8,9) else 0))<1e-6:continue
                path='pose.bones["'+bone+'"].'+part
                curve=action.fcurves.new(path,index=c,action_group=bone)
                curve.keyframe_points.add(len(vals))
                curve.keyframe_points.foreach_set('co',[u for frame,v in enumerate(vals,1) for u in (frame,v)])
                for key in curve.keyframe_points:key.interpolation='LINEAR'
                curve.update()
    print('Rig',i,name,flush=True)

for i,file in enumerate(sorted(Path(folder).glob('*.json'))):
    make(i,json.loads(file.read_text()))
# A full cast camera is supplied as well as the solid vertex-colour viewport.
studio=bpy.data.collections.new('Sân khấu')
scene.collection.children.link(studio)
camera=bpy.data.cameras.new('Toàn cảnh')
camera.type='ORTHO'
camera.ortho_scale=17.8
scene.camera=bpy.data.objects.new(camera.name,camera)
studio.objects.link(scene.camera)
scene.camera.location=(0,-28,2.8)
scene.camera.rotation_euler=(-scene.camera.location).to_track_quat('-Z','Y').to_euler()
for name,location,tint,energy in [
    ('Nắng',(-7,-11,10),(1,.846,.685),2300),
    ('Trăng',(9,-8,3),(.59,.79,1),1400),
    ('Viền',(1,4,8),(1,.712,.38),2200)]:
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.color=tint
    lamp.energy=energy
    lamp.shape='DISK'
    lamp.size=10
    obj=bpy.data.objects.new(name,lamp)
    studio.objects.link(obj)
    obj.location=location
    obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Vịnh đêm')
scene.world.color=(.024,.064,.087)
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.max_bounces=2
scene.cycles.use_denoising=False
scene.render.resolution_x=1800
scene.render.resolution_y=1420
scene.render.resolution_percentage=100
scene.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='VERTEX'
            space.shading.show_cavity=True
            space.shading.cavity_type='WORLD'
            space.overlay.show_overlays=False
            region=space.region_3d
            region.view_distance=17
            region.view_perspective='ORTHO'
            region.view_rotation=Quaternion((1,0,0),pi/2)
scene.view_settings.view_transform='Standard'
assert len(bpy.data.actions)==len(bpy.data.armatures)==len(bpy.data.meshes)==30
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=target,compress=True)
