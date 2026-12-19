import math

from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_camera, add_cloud, add_cube, add_ground, add_light_rig, add_loaf, add_text, animate_camera


def build(beat, frame_start, frame_end):
    add_ground('#8a5a3c', size=20)
    add_cube('BakeryWall', (0, 4, 2), (12, 0.3, 4), '#f3d6a0', noise_scale=5, wear=0.25, brick=True)
    add_cube('Counter', (0, 0, 0.6), (6, 1.2, 0.6), '#f7e2b5', noise_scale=5, wear=0.15)
    add_cube('Window', (3, 3.75, 2.5), (2, 0.1, 1.5), '#8fd5df', outline=0.01)
    add_cloud('WindowStorm', (3, 3.4, 2.8), scale=0.45, dark=True)
    add_text('BakerySign', 'BAKERY', (0, 3.65, 3.7), 0.5, '#3b1f2b')
    add_light_rig('warm')
    baker = create_character('Baker', (-1.5, 0, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='present')
    add_loaf('HookLoaf', (1.5, 0, 1.0), scale=1.0)
    camera = add_camera('Camera', (0, -12, 4), (0, 0, 1.5), lens=40)
    animate_camera(camera, (0, -12, 4), (0, -10, 3.5), (0, 0, 1.5), (0.5, 0, 1.3), frame_start, frame_end)
    return camera
