from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_building, add_cinnamon_roll, add_camera, add_cloud, add_cube, add_cylinder, add_ground, add_light_rig, animate_camera


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    add_building('CalmHouseA', (-4, 5, 0), (2.5, 2, 2.5), wall_color='#e8a75d')
    add_building('CalmChurch', (2, 6, 0), (3, 2.5, 3.5), wall_color='#f2d49b', roof_color='#5d6f8f', church=True)
    add_cloud('CalmCloudA', (-3, 7, 6), scale=1.2, dark=False)
    add_cloud('CalmCloudB', (3, 8, 7), scale=1.0, dark=False)
    add_cube('BreakfastTable', (0, 0, 0.7), (6, 1.5, 0.7), '#f7e2b5', noise_scale=5, wear=0.15)
    add_cinnamon_roll('BreakfastRoll', (0, 0, 1.1), scale=0.6)
    for i, x in enumerate((-1.5, 1.5)):
        add_cylinder(f'Mug_{i}', (x, -0.2, 1.2), (0.25, 0.25, 0.35), '#e88c7d', outline=0.01)
    add_light_rig('gold')
    baker = create_character('Baker', (-2, -1, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='eat')
    mayor = create_character('Mayor', (2, -1, 0), style='mayor')
    animate_character(mayor, frame_start, frame_end, pose='idle')
    camera = add_camera('Camera', (0, -12, 4), (0, 0, 1.5), lens=40)
    animate_camera(camera, (0, -12, 4), (0, -14, 5), (0, 0, 1.5), (0, 1, 2), frame_start, frame_end)
    return camera
