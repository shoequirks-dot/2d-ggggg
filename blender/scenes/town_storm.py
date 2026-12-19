from blender.rigs.character import animate_character, create_character
from blender.scenes.common import add_building, add_camera, add_cloud, add_ground, add_light_rig, add_sea, add_spiral, animate_camera, keyframe_transform


def build(beat, frame_start, frame_end):
    add_ground('#8a9a5b', size=30)
    add_sea()
    add_building('HouseA', (-4, 4, 0), (2.5, 2, 2.5), wall_color='#e8a75d')
    add_building('Bakery', (0, 5, 0), (3, 2.5, 3), wall_color='#f0c987', roof_color='#7d4b3a')
    add_building('Church', (4, 6, 0), (2.5, 2, 3.5), wall_color='#f2d49b', roof_color='#5d6f8f', church=True)
    cloud = add_cloud('StormCloud', (-2, 7, 6), scale=1.8, dark=True)
    keyframe_transform(cloud, frame_start, frame_end, start_location=(-2, 7, 6), end_location=(2, 7, 6))
    spiral = add_spiral('StormSpiral', (0, 7, 5), radius=2.2, turns=2.5, color='#d9f2e7', bevel=0.08, rotation=(1.5708, 0, 0))
    keyframe_transform(spiral, frame_start, frame_end, start_rotation=(1.5708, 0, 0), end_rotation=(1.5708, 0, 6.283))
    add_light_rig('storm')
    baker = create_character('Baker', (0, -2, 0), style='baker')
    animate_character(baker, frame_start, frame_end, pose='idle')
    camera = add_camera('Camera', (0, -15, 6), (0, 2, 2), lens=35)
    animate_camera(camera, (0, -15, 6), (2, -13, 5), (0, 2, 2), (0, 2, 2.5), frame_start, frame_end)
    return camera
