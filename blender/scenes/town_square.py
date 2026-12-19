from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_building, add_camera, add_ground, add_light_rig, add_loaf, animate_camera


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    add_building('SquareHouseA', (-4, 5, 0), (2.5, 2, 2.5), wall_color='#e8a75d')
    add_building('SquareHouseB', (0, 6, 0), (3, 2.5, 3), wall_color='#f0c987')
    add_building('SquareHouseC', (4, 5, 0), (2.5, 2, 2.5), wall_color='#d9836b')
    add_light_rig('warm')
    baker = create_character('Baker', (-1.5, -1, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='present')
    mayor = create_character('Mayor', (1.5, -1, 0), style='mayor')
    animate_character(mayor, frame_start, frame_end, pose='point')
    add_loaf('SquareLoaf', (0, -1, 0.8), scale=0.65)
    camera = add_camera('Camera', (0, -12, 4), (0, 0, 1.5), lens=40)
    animate_camera(camera, (0, -12, 4), (0.5, -10, 3.5), (0, 0, 1.5), (0.5, 0, 1.6), frame_start, frame_end)
    return camera
