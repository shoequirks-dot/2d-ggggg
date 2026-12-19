import math

import bpy

from blender.scenes.common import add_cone, add_cube, add_cylinder, add_sphere, keyframe_transform


def create_character(name, location, style='baker'):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    root.location = location
    skin = '#f2b38a' if style == 'baker' else '#e8a98a'
    coat = '#3b8f8a' if style == 'baker' else '#70528e'
    parts = {}
    for side, x in (('l', -0.25), ('r', 0.25)):
        leg = add_cylinder(f'{name}_leg_{side}', (x, 0, 0.45), (0.16, 0.16, 0.45), '#5b3a4a' if style == 'baker' else '#3c3048', outline=0.012)
        leg.parent = root
        shoe = add_cube(f'{name}_shoe_{side}', (x, -0.12, 0.08), (0.22, 0.35, 0.12), '#2d2330', outline=0.01)
        shoe.parent = root
    body = add_cube(f'{name}_body', (0, 0, 1.1), (0.55, 0.35, 0.65), coat, outline=0.018, noise_scale=5, wear=0.2)
    body.parent = root
    parts['body'] = body
    if style == 'baker':
        apron = add_cube(f'{name}_apron', (0, -0.37, 1.0), (0.45, 0.05, 0.55), '#fff4dc', outline=0.01)
        apron.parent = root
    head = add_sphere(f'{name}_head', (0, 0, 1.95), (0.45, 0.4, 0.5), skin, outline=0.018, noise_scale=4, wear=0.1)
    head.parent = root
    parts['head'] = head
    hair = add_sphere(f'{name}_hair', (0, 0.06, 2.18), (0.46, 0.38, 0.25), '#6b3e2e', outline=0.012)
    hair.parent = root
    if style == 'baker':
        hat_base = add_cylinder(f'{name}_hat_base', (0, 0, 2.35), (0.38, 0.38, 0.22), '#fff8e8', outline=0.012)
        hat_base.parent = root
        for i, (x, z, r) in enumerate([(-0.22, 2.55, 0.25), (0, 2.65, 0.3), (0.22, 2.55, 0.25)]):
            puff = add_sphere(f'{name}_hat_puff_{i}', (x, 0, z), (r, r, r * 0.8), '#fff8e8', outline=0.01)
            puff.parent = root
    else:
        brim = add_cylinder(f'{name}_hat_brim', (0, 0, 2.2), (0.5, 0.5, 0.06), '#3c3048', outline=0.01)
        brim.parent = root
        hat = add_cylinder(f'{name}_hat', (0, 0, 2.45), (0.34, 0.34, 0.45), '#3c3048', outline=0.012)
        hat.parent = root
    for side, x in (('l', -0.15), ('r', 0.15)):
        eye = add_sphere(f'{name}_eye_{side}', (x, -0.38, 2.0), (0.045, 0.035, 0.06), '#3b1f2b', outline=0.0)
        eye.parent = root
    nose = add_sphere(f'{name}_nose', (0, -0.43, 1.88), (0.08, 0.08, 0.07), skin, outline=0.008)
    nose.parent = root
    mouth = add_cube(f'{name}_mouth', (0, -0.4, 1.76), (0.18, 0.025, 0.025), '#3b1f2b', outline=0.0)
    mouth.parent = root
    if style == 'mayor':
        mustache = add_cube(f'{name}_mustache', (0, -0.42, 1.82), (0.28, 0.04, 0.05), '#6b3e2e', outline=0.005)
        mustache.parent = root
    for side, x in (('l', -0.65), ('r', 0.65)):
        pivot = bpy.data.objects.new(f'{name}_arm_{side}_pivot', None)
        bpy.context.scene.collection.objects.link(pivot)
        pivot.location = (x, 0, 1.35)
        pivot.parent = root
        arm = add_cylinder(f'{name}_arm_{side}', (0, 0, -0.3), (0.11, 0.11, 0.55), skin, outline=0.012)
        arm.parent = pivot
        hand = add_sphere(f'{name}_hand_{side}', (0, 0, -0.62), (0.13, 0.13, 0.13), skin, outline=0.01)
        hand.parent = pivot
        parts[f'arm_{side}'] = pivot
    parts['root'] = root
    return parts


def animate_character(rig, frame_start, frame_end, pose='idle'):
    root = rig['root']
    base = root.location.copy()
    mid = (frame_start + frame_end) // 2
    root.location = base
    root.keyframe_insert(data_path='location', frame=frame_start)
    root.location = (base.x, base.y, base.z + 0.08)
    root.keyframe_insert(data_path='location', frame=mid)
    root.location = base
    root.keyframe_insert(data_path='location', frame=frame_end)
    head = rig['head']
    keyframe_transform(head, frame_start, frame_end, start_rotation=(0, 0, math.radians(-3)), end_rotation=(0, 0, math.radians(3)))
    poses = {
        'idle': ((-0.15, 0, 0), (0.15, 0, 0)),
        'present': ((0, math.radians(-55), 0), (0, math.radians(55), 0)),
        'point': ((0, math.radians(-20), 0), (math.radians(65), 0, 0)),
        'bake': ((math.radians(45), 0, 0), (math.radians(45), 0, 0)),
        'shock': ((0, math.radians(-75), 0), (0, math.radians(75), 0)),
        'eat': ((0, math.radians(-15), 0), (math.radians(85), 0, 0)),
        'smug': ((0, math.radians(-20), 0), (0, math.radians(20), 0)),
    }
    left, right = poses.get(pose, poses['idle'])
    keyframe_transform(rig['arm_l'], frame_start, frame_end, start_rotation=left, end_rotation=(left[0] * 0.8, left[1] * 1.1, left[2]))
    keyframe_transform(rig['arm_r'], frame_start, frame_end, start_rotation=right, end_rotation=(right[0] * 0.8, right[1] * 1.1, right[2]))
