import math

from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_building, add_camera, add_cube, add_ground, add_light_rig, add_loaf, animate_camera, keyframe_transform


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    add_building('Bakery', (0, 2, 0), (5, 3, 3), wall_color='#f0c987', roof_color='#7d4b3a')
    roof = add_cube('LooseRoof', (0, 2, 3.4), (5.5, 3.5, 0.25), '#b65c45', noise_scale=6, wear=0.25)
    keyframe_transform(
        roof,
        frame_start,
        frame_end,
        start_location=(0, 2, 3.4),
        end_location=(2, 2, 6.5),
        start_rotation=(0, 0, 0),
        end_rotation=(0, math.radians(28), math.radians(12)),
    )
    for i in range(5):
        shingle = add_cube(f'Shingle_{i}', (-2 + i, 1 + i * 0.3, 4 + i * 0.4), (0.4, 0.3, 0.08), '#b65c45', outline=0.008)
        keyframe_transform(shingle, frame_start, frame_end, start_location=(-2 + i, 1 + i * 0.3, 4 + i * 0.4), end_location=(-3 + i * 1.5, -2, 1 + i * 0.2), start_rotation=(0, 0, 0), end_rotation=(i, i * 0.5, i))
    add_light_rig('storm')
    baker = create_character('Baker', (0, -1, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='bake')
    add_loaf('RoofLoaf', (0, -1, 0.8), scale=0.8)
    camera = add_camera('Camera', (0, -14, 6), (0, 2, 2.5), lens=35)
    animate_camera(camera, (0, -14, 6), (0, -12, 6), (0, 2, 2.5), (0, 2, 3.5), frame_start, frame_end)
    return camera
