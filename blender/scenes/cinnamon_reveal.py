import math

import bpy

from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_cinnamon_roll, add_camera, add_cube, add_ground, add_light_rig, add_loaf, add_spiral, animate_camera, keyframe_transform


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    loaf = add_loaf('RevealLoaf', (0, 0, 1), scale=1.5)
    keyframe_transform(loaf, frame_start, frame_end, start_scale=(1, 1, 1), end_scale=(0.01, 0.01, 0.01))
    knife = add_cube('Knife', (-1, -0.5, 2), (0.12, 0.12, 1.4), '#d9e2ea', outline=0.008)
    keyframe_transform(knife, frame_start, frame_end, start_location=(-1, -0.5, 2), end_location=(1, -0.5, 2), start_rotation=(0, 0, math.radians(-20)), end_rotation=(0, 0, math.radians(20)))
    roll_root = bpy.data.objects.new('RollRoot', None)
    bpy.context.scene.collection.objects.link(roll_root)
    roll_root.location = (0, 0, 1)
    base, spiral = add_cinnamon_roll('RevealRoll', (0, 0, 0), scale=1.0)
    base.parent = roll_root
    spiral.parent = roll_root
    keyframe_transform(roll_root, frame_start, frame_end, start_scale=(0.01, 0.01, 0.01), end_scale=(1.2, 1.2, 1.2))
    storm = add_spiral('RevealStorm', (0, 4, 4), radius=2.0, turns=2.5, color='#d9f2e7', bevel=0.08, rotation=(1.5708, 0, 0))
    keyframe_transform(storm, frame_start, frame_end, start_scale=(1, 1, 1), end_scale=(0.01, 0.01, 0.01), start_rotation=(1.5708, 0, 0), end_rotation=(1.5708, 0, 6.283))
    add_light_rig('night')
    baker = create_character('Baker', (-1.8, -1, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='point')
    camera = add_camera('Camera', (0, -10, 3.5), (0, 0, 1.5), lens=35)
    animate_camera(camera, (0, -10, 3.5), (0, -16, 5.5), (0, 0, 1.5), (0, 0, 2), frame_start, frame_end)
    return camera
