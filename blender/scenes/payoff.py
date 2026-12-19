from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_cinnamon_roll, add_camera, add_cube, add_ground, add_light_rig, add_text, animate_camera, keyframe_transform


def build(beat, frame_start, frame_end):
    add_ground('#8a5a3c', size=20)
    add_cube('PayoffWall', (0, 4, 2), (12, 0.3, 4), '#f3d6a0', noise_scale=5, wear=0.25, brick=True)
    add_cube('PayoffCounter', (0, 0, 0.6), (6, 1.2, 0.6), '#f7e2b5', noise_scale=5, wear=0.15)
    add_text('PayoffSign', 'BAKERY', (0, 3.65, 3.7), 0.5, '#3b1f2b')
    add_light_rig('warm')
    baker = create_character('Baker', (-1.2, 0, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='smug')
    base, spiral = add_cinnamon_roll('PayoffRoll', (1.0, 0, 1.0), scale=0.8)
    keyframe_transform(spiral, frame_start, frame_end, start_rotation=(0, 0, 0), end_rotation=(0, 0, 0.35))
    camera = add_camera('Camera', (0, -11, 4), (0, 0, 1.5), lens=38)
    animate_camera(camera, (0, -11, 4), (0, -9, 3.5), (0, 0, 1.5), (0, 0, 1.6), frame_start, frame_end)
    return camera
