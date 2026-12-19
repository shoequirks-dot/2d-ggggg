import argparse
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from blender.scenes.common import reset_scene


def load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def parse_args():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument('--preview', action='store_true')
    parser.add_argument('--final', action='store_true')
    parser.add_argument('--scene')
    return parser.parse_args(argv)


def main():
    args = parse_args()
    preview = not args.final
    timeline = json.loads((ROOT / 'src/timeline.json').read_text())
    beats = [beat for beat in timeline['beats'] if not args.scene or beat['beat_id'] == args.scene]
    if not beats:
        raise SystemExit(f'Unknown scene: {args.scene}')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    passes = ROOT / 'build/passes'
    passes.mkdir(parents=True, exist_ok=True)
    rendered = []
    for index, beat in enumerate(beats):
        scene = reset_scene(preview)
        local_start = round(beat['start_s'] * timeline['fps'])
        local_end = round(beat['end_s'] * timeline['fps']) - local_start
        local_end = max(2, local_end)
        scene.frame_start = 1
        scene.frame_end = local_end
        module = load_module(beat['scene_module'], f"story_{beat['beat_id']}")
        module.build(beat, 1, local_end)
        if preview:
            mid = (1 + local_end) // 2
            scene.frame_set(mid)
            output = passes / f'preview_{index:02d}.png'
            scene.render.filepath = str(output)
            bpy.ops.render.render(write_still=True)
            rendered.append(output)
            print(f'PREVIEW {beat["beat_id"]} frame={mid} output={output}')
        else:
            output_dir = passes / beat['beat_id']
            output_dir.mkdir(parents=True, exist_ok=True)
            scene.render.filepath = str(output_dir / 'frame_')
            bpy.ops.render.render(animation=True)
            print(f'FINAL {beat["beat_id"]} frames=1-{local_end} output={output_dir}')
    if preview and not args.scene and rendered:
        sheet = ROOT / 'build/preview_contact_sheet.jpg'
        command = [
            'ffmpeg', '-y', '-v', 'error', '-framerate', '1', '-start_number', '0',
            '-i', str(passes / 'preview_%02d.png'), '-vf', 'scale=270:480,tile=4x2',
            '-frames:v', '1', str(sheet),
        ]
        subprocess.run(command, check=True)
        print(f'CONTACT_SHEET {sheet}')


if __name__ == '__main__':
    main()
