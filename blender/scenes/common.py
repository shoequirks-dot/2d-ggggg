import math

import bpy
from mathutils import Vector

from blender.shaders.stylized_toon import apply_toon, configure_render, rgba


def reset_scene(preview=False):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    scene = bpy.context.scene
    configure_render(scene, preview)
    return scene


def finish_mesh(obj, name, color, outline=0.015, **kwargs):
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.name = name
    apply_toon(obj, name, color, outline=outline, **kwargs)
    return obj


def add_cube(name, location, scale, color, outline=0.015, **kwargs):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_sphere(name, location, scale, color, outline=0.015, **kwargs):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_cylinder(name, location, scale, color, outline=0.015, **kwargs):
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=1, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_cone(name, location, scale, color, outline=0.015, **kwargs):
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=1, radius2=0, depth=1, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_torus(name, location, scale, color, outline=0.015, **kwargs):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.25, major_segments=32, minor_segments=12, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_plane(name, location, scale, color, outline=0.0, **kwargs):
    bpy.ops.mesh.primitive_plane_add(size=1, location=location)
    obj = bpy.context.object
    obj.scale = scale
    return finish_mesh(obj, name, color, outline=outline, **kwargs)


def add_text(name, body, location, size, color, rotation=(math.radians(90), 0, 0), outline=0.004):
    curve = bpy.data.curves.new(name, type='FONT')
    curve.body = body
    curve.align_x = 'CENTER'
    curve.align_y = 'CENTER'
    curve.size = size
    curve.extrude = 0.01
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    return finish_mesh(obj, name, color, outline=outline)


def point_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def add_camera(name, location, target, lens=50):
    data = bpy.data.cameras.new(name)
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    data.lens = lens
    point_at(obj, target)
    bpy.context.scene.camera = obj
    return obj


def add_area_light(name, location, target, energy, color, size=5.0):
    data = bpy.data.lights.new(name, type='AREA')
    data.energy = energy
    data.color = rgba(color)[:3]
    data.shape = 'DISK'
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    point_at(obj, target)
    return obj


def add_light_rig(mood='warm'):
    presets = {
        'warm': [((4, -4, 6), (0, 0, 1), 1100, '#ffd6a0'), ((-4, -2, 3), (0, 0, 1), 450, '#9fc8ff'), ((0, 4, 5), (0, 0, 1), 800, '#fff1d6')],
        'storm': [((4, -4, 6), (0, 0, 1), 650, '#b8d8c0'), ((-4, -2, 3), (0, 0, 1), 350, '#6f8fbf'), ((0, 4, 5), (0, 0, 1), 500, '#d9f2e7')],
        'gold': [((4, -4, 6), (0, 0, 1), 1200, '#ffc47a'), ((-4, -2, 3), (0, 0, 1), 400, '#ffdf9e'), ((0, 4, 5), (0, 0, 1), 700, '#fff0b8')],
        'night': [((4, -4, 6), (0, 0, 1), 500, '#8fb8ff'), ((-4, -2, 3), (0, 0, 1), 250, '#5f6fbf'), ((0, 4, 5), (0, 0, 1), 600, '#d9f2e7')],
    }
    lights = []
    for i, (location, target, energy, color) in enumerate(presets.get(mood, presets['warm'])):
        lights.append(add_area_light(f'{mood}_light_{i}', location, target, energy, color))
    return lights


def set_keyframe_interpolation(obj, easing='EASE_IN_OUT'):
    if not obj.animation_data or not obj.animation_data.action:
        return
    for fcurve in obj.animation_data.action.fcurves:
        for point in fcurve.keyframe_points:
            point.interpolation = 'BEZIER'
            point.easing = easing


def animate_camera(camera, start_location, end_location, start_target, end_target, frame_start, frame_end):
    camera.location = start_location
    point_at(camera, start_target)
    camera.keyframe_insert(data_path='location', frame=frame_start)
    camera.keyframe_insert(data_path='rotation_euler', frame=frame_start)
    camera.location = end_location
    point_at(camera, end_target)
    camera.keyframe_insert(data_path='location', frame=frame_end)
    camera.keyframe_insert(data_path='rotation_euler', frame=frame_end)
    set_keyframe_interpolation(camera)


def keyframe_transform(obj, frame_start, frame_end, start_location=None, end_location=None, start_rotation=None, end_rotation=None, start_scale=None, end_scale=None):
    if start_location is not None:
        obj.location = start_location
        obj.keyframe_insert(data_path='location', frame=frame_start)
    if end_location is not None:
        obj.location = end_location
        obj.keyframe_insert(data_path='location', frame=frame_end)
    if start_rotation is not None:
        obj.rotation_euler = start_rotation
        obj.keyframe_insert(data_path='rotation_euler', frame=frame_start)
    if end_rotation is not None:
        obj.rotation_euler = end_rotation
        obj.keyframe_insert(data_path='rotation_euler', frame=frame_end)
    if start_scale is not None:
        obj.scale = start_scale
        obj.keyframe_insert(data_path='scale', frame=frame_start)
    if end_scale is not None:
        obj.scale = end_scale
        obj.keyframe_insert(data_path='scale', frame=frame_end)
    set_keyframe_interpolation(obj)


def add_ground(color='#8a9a5b', size=30):
    return add_plane('Ground', (0, 0, -0.05), (size, size, 1), color, outline=0.0, noise_scale=8, wear=0.15)


def add_sea(location=(0, 8, -0.02), color='#2b7f95'):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24, y_subdivisions=24, size=20, location=location)
    obj = bpy.context.object
    obj.name = 'Sea'
    wave = obj.modifiers.new('SeaWaves', 'WAVE')
    wave.height = 0.18
    wave.width = 1.4
    wave.speed = 0.08
    return finish_mesh(obj, 'Sea', color, outline=0.0, noise_scale=6, wear=0.1)


def add_building(name, location, scale, wall_color='#f0c987', roof_color='#a84f3d', church=False):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    root.location = location
    wall = add_cube(f'{name}_wall', (0, 0, scale[2] / 2), scale, wall_color, noise_scale=5, wear=0.25)
    wall.parent = root
    roof = add_cone(f'{name}_roof', (0, 0, scale[2] + scale[2] * 0.25), (scale[0] * 0.75, scale[1] * 0.75, scale[2] * 0.5), roof_color, noise_scale=6, wear=0.2)
    roof.parent = root
    if church:
        spire = add_cone(f'{name}_spire', (0, 0, scale[2] + scale[2] * 0.75), (scale[0] * 0.25, scale[1] * 0.25, scale[2] * 0.5), '#f4d06f')
        spire.parent = root
    for x in (-scale[0] * 0.25, scale[0] * 0.25):
        window = add_cube(f'{name}_window', (x, -scale[1] / 2 - 0.01, scale[2] * 0.6), (scale[0] * 0.18, 0.04, scale[2] * 0.22), '#8fd5df', outline=0.008)
        window.parent = root
    door = add_cube(f'{name}_door', (0, -scale[1] / 2 - 0.02, scale[2] * 0.25), (scale[0] * 0.22, 0.05, scale[2] * 0.5), '#70452f', outline=0.008)
    door.parent = root
    return root


def add_cloud(name, location, scale=1.0, dark=False):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    root.location = location
    color = '#34445f' if dark else '#f7f2df'
    for i, (x, y, z, r) in enumerate([(-0.7, 0, 0, 0.55), (0, 0, 0.25, 0.75), (0.75, 0, 0, 0.58), (0, 0, -0.15, 0.65)]):
        puff = add_sphere(f'{name}_puff_{i}', (x * scale, y * scale, z * scale), (r * scale, r * scale * 0.7, r * scale * 0.65), color, outline=0.01, noise_scale=3, wear=0.1)
        puff.parent = root
    return root


def add_loaf(name='Loaf', location=(0, 0, 0.5), scale=1.0):
    loaf = add_sphere(name, location, (1.2 * scale, 0.75 * scale, 0.55 * scale), '#e9bd72', outline=0.02, noise_scale=5, wear=0.2)
    for i, x in enumerate((-0.45, 0.0, 0.45)):
        score = add_cube(f'{name}_score_{i}', (location[0] + x * scale, location[1] - 0.05 * scale, location[2] + 0.48 * scale), (0.08 * scale, 0.5 * scale, 0.04 * scale), '#fff0c2', outline=0.005)
        score.rotation_euler[1] = math.radians(25)
    return loaf


def add_spiral(name, location, radius=1.5, turns=3.0, color='#c98543', bevel=0.12, rotation=(0, 0, 0)):
    curve = bpy.data.curves.new(name, type='CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = bevel
    curve.bevel_resolution = 3
    spline = curve.splines.new('POLY')
    points = 120
    spline.points.add(points - 1)
    for i in range(points):
        t = (i / (points - 1)) * turns * 2 * math.pi
        r = radius * (i / (points - 1))
        spline.points[i].co = (r * math.cos(t), r * math.sin(t), 0, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.object
    return finish_mesh(obj, name, color, outline=0.01, noise_scale=4, wear=0.15)


def add_cinnamon_roll(name='CinnamonRoll', location=(0, 0, 1), scale=1.0):
    base = add_cylinder(f'{name}_base', location, (1.5 * scale, 1.5 * scale, 0.35 * scale), '#b96b3c', outline=0.02, noise_scale=5, wear=0.2)
    spiral = add_spiral(f'{name}_spiral', (location[0], location[1], location[2] + 0.2 * scale), radius=1.35 * scale, turns=3.2, color='#f7d88c', bevel=0.14 * scale)
    return base, spiral


def add_dough(name='Dough', location=(0, 0, 1), scale=1.0):
    obj = add_sphere(name, location, (1.4 * scale, 1.1 * scale, 1.6 * scale), '#e9bd72', outline=0.02, noise_scale=4, wear=0.15)
    texture = bpy.data.textures.new(f'{name}_clouds', type='CLOUDS')
    texture.noise_scale = 0.35
    displace = obj.modifiers.new('DoughNoise', 'DISPLACE')
    displace.texture = texture
    displace.strength = 0.18 * scale
    return obj
