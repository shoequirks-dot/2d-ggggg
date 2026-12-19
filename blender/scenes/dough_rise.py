from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_building, add_camera, add_dough, add_ground, add_light_rig, animate_camera, keyframe_transform


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    add_building('RiseHouseA', (-4, 5, 0), (2.5, 2, 2.5), wall_color='#e8a75d')
    add_building('RiseChurch', (1, 6, 0), (3, 2.5, 4), wall_color='#f2d49b', roof_color='#5d6f8f', church=True)
    add_building('RiseHouseB', (5, 5, 0), (2.5, 2, 2.5), wall_color='#d9836b')
    dough = add_dough('RisingDough', (0, 1, 1), scale=0.5)
    keyframe_transform(
        dough,
        frame_start,
        frame_end,
        start_location=(0, 1, 1),
        end_location=(0, 1, 5),
        start_scale=(1, 1, 1),
        end_scale=(2.4, 2.4, 2.4),
    )
    add_light_rig('storm')
    baker = create_character('Baker', (-2.5, -1, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='shock')
    mayor = create_character('Mayor', (2.5, -1, 0), style='mayor')
    animate_character(mayor, frame_start, frame_end, pose='shock')
    camera = add_camera('Camera', (0, -14, 3), (0, 1, 2), lens=35)
    animate_camera(camera, (0, -14, 3), (0, -16, 7), (0, 1, 2), (0, 1, 4), frame_start, frame_end)
    return camera
