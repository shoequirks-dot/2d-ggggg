import bpy


def rgba(hex_color):
    value = hex_color.lstrip('#')
    channels = [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return (*linear, 1.0)


def scale_color(color, factor):
    return tuple(min(1.0, max(0.0, c * factor)) for c in color[:3]) + (1.0,)


def toon_material(name, color, dark=None, light=None, noise_scale=4.0, wear=0.15, brick=False, voronoi=False, grain=0.08):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    base = rgba(color) if isinstance(color, str) else color
    dark_color = rgba(dark) if isinstance(dark, str) else (dark or scale_color(base, 0.7))
    light_color = rgba(light) if isinstance(light, str) else (light or scale_color(base, 1.15))
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    output.location = (900, 0)
    toon = nodes.new('ShaderNodeBsdfToon')
    toon.location = (650, 0)
    toon.component = 'DIFFUSE'
    toon.inputs['Size'].default_value = 0.65
    toon.inputs['Smooth'].default_value = 0.15
    links.new(toon.outputs[0], output.inputs['Surface'])
    texcoord = nodes.new('ShaderNodeTexCoord')
    texcoord.location = (-900, 0)
    noise = nodes.new('ShaderNodeTexNoise')
    noise.location = (-650, 200)
    noise.inputs['Scale'].default_value = noise_scale
    noise.inputs['Detail'].default_value = 3.0
    noise.inputs['Roughness'].default_value = 0.7
    links.new(texcoord.outputs['Generated'], noise.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.location = (-400, 200)
    ramp.color_ramp.elements[0].position = 0.2
    ramp.color_ramp.elements[0].color = dark_color
    ramp.color_ramp.elements[1].position = 0.8
    ramp.color_ramp.elements[1].color = light_color
    middle = ramp.color_ramp.elements.new(0.5)
    middle.color = base
    links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    color_output = ramp.outputs['Color']
    if brick:
        brick_node = nodes.new('ShaderNodeTexBrick')
        brick_node.location = (-400, -100)
        brick_node.inputs['Scale'].default_value = 5.0
        brick_node.inputs['Mortar Size'].default_value = 0.025
        brick_node.inputs['Color1'].default_value = base
        brick_node.inputs['Color2'].default_value = dark_color
        brick_node.inputs['Mortar'].default_value = dark_color
        links.new(texcoord.outputs['Generated'], brick_node.inputs['Vector'])
        mix_brick = nodes.new('ShaderNodeMixRGB')
        mix_brick.location = (-100, 150)
        mix_brick.blend_type = 'MIX'
        mix_brick.inputs[0].default_value = 0.35
        links.new(color_output, mix_brick.inputs[1])
        links.new(brick_node.outputs['Color'], mix_brick.inputs[2])
        color_output = mix_brick.outputs[0]
    if voronoi or wear >= 0.35:
        vor = nodes.new('ShaderNodeTexVoronoi')
        vor.location = (-650, -350)
        vor.feature = 'DISTANCE_TO_EDGE'
        vor.inputs['Scale'].default_value = noise_scale * 2.5
        links.new(texcoord.outputs['Generated'], vor.inputs['Vector'])
        wear_ramp = nodes.new('ShaderNodeValToRGB')
        wear_ramp.location = (-400, -350)
        wear_ramp.color_ramp.elements[0].position = 0.0
        wear_ramp.color_ramp.elements[0].color = (1, 1, 1, 1)
        wear_ramp.color_ramp.elements[1].position = 0.18
        wear_ramp.color_ramp.elements[1].color = (0, 0, 0, 1)
        links.new(vor.outputs['Distance'], wear_ramp.inputs['Fac'])
        mix_wear = nodes.new('ShaderNodeMixRGB')
        mix_wear.location = (150, 100)
        mix_wear.blend_type = 'MIX'
        mix_wear.inputs[0].default_value = wear
        links.new(color_output, mix_wear.inputs[1])
        links.new(wear_ramp.outputs['Color'], mix_wear.inputs[2])
        color_output = mix_wear.outputs[0]
    links.new(color_output, toon.inputs['Color'])
    grain_noise = nodes.new('ShaderNodeTexNoise')
    grain_noise.location = (-400, -600)
    grain_noise.inputs['Scale'].default_value = 120.0
    grain_noise.inputs['Detail'].default_value = 2.0
    links.new(texcoord.outputs['Generated'], grain_noise.inputs['Vector'])
    bump = nodes.new('ShaderNodeBump')
    bump.location = (350, -250)
    bump.inputs['Strength'].default_value = grain
    bump.inputs['Distance'].default_value = 0.02
    links.new(grain_noise.outputs['Fac'], bump.inputs['Height'])
    links.new(bump.outputs['Normal'], toon.inputs['Normal'])
    return mat


def outline_material():
    name = 'Ink_Plum_Outline'
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    output = nodes.new('ShaderNodeOutputMaterial')
    emission = nodes.new('ShaderNodeEmission')
    emission.inputs['Color'].default_value = rgba('#3b1f2b')
    emission.inputs['Strength'].default_value = 1.0
    links.new(emission.outputs[0], output.inputs['Surface'])
    return mat


def apply_toon(obj, name, color, outline=0.015, **kwargs):
    if obj.type != 'MESH':
        return obj
    mat = toon_material(name, color, **kwargs)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    obj['ink_outline_thickness'] = outline
    return obj


def configure_render(scene, preview=False):
    for engine in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE', 'BLENDER_EEVEE_LEGACY'):
        try:
            scene.render.engine = engine
            break
        except TypeError:
            continue
    scene.render.resolution_x = 540 if preview else 1080
    scene.render.resolution_y = 960 if preview else 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.film_transparent = False
    if hasattr(scene, 'eevee'):
        scene.eevee.taa_render_samples = 16 if preview else 64
        if hasattr(scene.eevee, 'use_gtao'):
            scene.eevee.use_gtao = True
            scene.eevee.gtao_distance = 3.0
        if hasattr(scene.eevee, 'use_shadows'):
            scene.eevee.use_shadows = True
        if hasattr(scene.eevee, 'use_raytracing'):
            scene.eevee.use_raytracing = not preview
    scene.render.use_freestyle = True
    view_layer = scene.view_layers[0]
    view_layer.use_freestyle = True
    lineset = view_layer.freestyle_settings.linesets[0] if len(view_layer.freestyle_settings.linesets) else view_layer.freestyle_settings.linesets.new('InkLines')
    if lineset.linestyle is None:
        lineset.linestyle = bpy.data.linestyles.new('InkStyle')
    lineset.linestyle.color = (0.05, 0.02, 0.04)
    lineset.linestyle.thickness = 1.2 if preview else 2.0
    lineset.select_silhouette = True
    lineset.select_border = True
    lineset.select_crease = True
    scene.view_settings.view_transform = 'Standard'
    try:
        scene.view_settings.look = 'Medium High Contrast'
    except TypeError:
        pass
    world = scene.world or bpy.data.worlds.new('ToonWorld')
    scene.world = world
    world.use_nodes = True
    background = world.node_tree.nodes.get('Background')
    if background:
        background.inputs['Color'].default_value = rgba('#27364f')
        background.inputs['Strength'].default_value = 0.35
