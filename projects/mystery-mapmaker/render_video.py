#!/usr/bin/env python3
"""Render the Kokoro-timed Mapmaker short at 1080x1920 and 30 fps."""
import os
import math
import json
import subprocess
import textwrap
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

ROOT = os.path.dirname(__file__)
with open(os.path.join(ROOT, 'work', 'voice_timing.json'), encoding='utf-8') as timing_file:
    TIMING = json.load(timing_file)

W, H = 1080, 1920
FPS = 30
TOTAL_FRAMES = TIMING['total_frames']
BEATS = TIMING['segments']
ANIMATION_FRAME = 0
OUTPUT_DIR = os.path.join(ROOT, 'output')
FRAMES_DIR = os.path.join(OUTPUT_DIR, 'frames-kokoro')
VIDEO_PATH = os.path.join(OUTPUT_DIR, 'the-mapmaker-kokoro.mp4')
AUDIO_PATH = os.path.join(OUTPUT_DIR, 'kokoro', 'final_mix.wav')

# Colors (from Atlas terms)
COLORS = {
    'ink': (26, 26, 26),
    'deep_blue': (26, 42, 74),
    'purple': (45, 27, 78),
    'warm_accent': (212, 165, 116),
    'paper': (232, 220, 192),
    'gold': (201, 162, 39),
    'shadow1': (42, 42, 58),
    'shadow2': (26, 26, 42),
    'skin': (232, 196, 160),
    'hair': (61, 40, 23),
    'coat': (45, 27, 78),
    'white': (255, 255, 255),
    'red': (139, 0, 0),
}

# Safe zones
SAFE_X_MIN = int(W * 0.15)
SAFE_X_MAX = int(W * 0.85)
SAFE_Y_MIN = int(H * 0.20)
SAFE_Y_MAX = int(H * 0.75)
CAPTION_Y_MIN = int(H * 0.70)
CAPTION_Y_MAX = int(H * 0.95)

# Try to load a font
try:
    FONT_BOLD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 48)
    FONT_REGULAR = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 32)
    FONT_CAPTION = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 42)
    FONT_SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
    FONT_TINY = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
except:
    FONT_BOLD = ImageFont.load_default(size=64)
    FONT_REGULAR = ImageFont.load_default(size=36)
    FONT_CAPTION = ImageFont.load_default(size=48)
    FONT_SMALL = ImageFont.load_default(size=28)
    FONT_TINY = ImageFont.load_default(size=20)


def ease_in_out(t):
    return 2 * t * t if t < 0.5 else 1 - pow(-2 * t + 2, 2) / 2


def ease_out(t):
    return 1 - pow(1 - t, 3)


def draw_study(draw, frame):
    """Draw the Dark Academia study environment."""
    # Background - deep blue wall
    draw.rectangle([0, 0, W, H], fill=COLORS['deep_blue'])

    # Wainscoting (lower wall panel)
    draw.rectangle([0, int(H * 0.6), W, H], fill=COLORS['shadow1'])
    draw.line([0, int(H * 0.6), W, int(H * 0.6)], fill=COLORS['ink'], width=4)

    # Clerestory windows (high windows)
    window_y = int(H * 0.15)
    window_h = int(H * 0.2)
    for i in range(3):
        x = int(W * 0.15 + i * W * 0.25)
        draw.rectangle([x, window_y, x + int(W * 0.15), window_y + window_h],
                       fill=(74, 111, 165), outline=COLORS['ink'], width=4)
        # Window cross bars
        draw.line([x + int(W * 0.075), window_y, x + int(W * 0.075), window_y + window_h],
                  fill=COLORS['ink'], width=2)
        draw.line([x, window_y + window_h // 2, x + int(W * 0.15), window_y + window_h // 2],
                  fill=COLORS['ink'], width=2)

    # Desk
    desk_y = int(H * 0.55)
    draw.rectangle([int(W * 0.1), desk_y, int(W * 0.9), desk_y + int(H * 0.05)],
                   fill=(61, 40, 23), outline=COLORS['ink'], width=4)

    # Desk legs
    draw.rectangle([int(W * 0.15), desk_y + int(H * 0.05), int(W * 0.2), desk_y + int(H * 0.25)],
                   fill=(42, 26, 15))
    draw.rectangle([int(W * 0.8), desk_y + int(H * 0.05), int(W * 0.85), desk_y + int(H * 0.25)],
                   fill=(42, 26, 15))

    # Old map on desk
    map_x = int(W * 0.25)
    map_y = desk_y - int(H * 0.08)
    map_w = int(W * 0.5)
    map_h = int(H * 0.1)
    draw.rectangle([map_x, map_y, map_x + map_w, map_y + map_h],
                   fill=COLORS['paper'], outline=COLORS['ink'], width=3)

    # Map lines (glowing impossible geography)
    glow = 0.5 + 0.5 * math.sin(frame * 0.1)
    gold_glow = tuple(int(c * glow) for c in COLORS['gold'])
    # Draw a bezier-like curve
    points = []
    for t in range(0, 101, 5):
        tt = t / 100
        # Simple curve approximation
        x = map_x + int(map_w * (0.1 + 0.85 * tt))
        y = map_y + int(map_h * (0.3 + 0.2 * math.sin(tt * math.pi * 2)))
        points.append((x, y))
    if len(points) > 1:
        draw.line(points, fill=gold_glow, width=4)


def draw_mapmaker(draw, x, y, scale=1.0, expression='side-eye'):
    """Draw Elias Vane the mapmaker character."""
    s = scale
    y += int(6 * math.sin(ANIMATION_FRAME * 0.12))

    # Body - Lanky Proportions (tall, narrow coat)
    body_points = [
        (x - 15*s, y),           # Left shoulder
        (x - 12*s, y + 60*s),    # Left side
        (x - 18*s, y + 100*s),   # Left coat tail
        (x + 18*s, y + 100*s),   # Right coat tail
        (x + 12*s, y + 60*s),    # Right side
        (x + 15*s, y),           # Right shoulder
    ]
    draw.polygon(body_points, fill=COLORS['coat'], outline=COLORS['ink'], width=int(3*s))

    # Head - narrow oval
    head_w = int(12 * s)
    head_h = int(18 * s)
    draw.ellipse([x - head_w, y - 25*s - head_h, x + head_w, y - 25*s + head_h],
                 fill=COLORS['skin'], outline=COLORS['ink'], width=int(3*s))

    # Hair
    draw.pieslice([x - 13*s, y - 45*s, x + 13*s, y - 25*s], 180, 360,
                  fill=COLORS['hair'], outline=COLORS['ink'], width=int(2*s))

    # Eyes based on expression
    eye_y = y - 25 * s
    if expression == 'side-eye':
        # Side-Eye: pupils shifted
        draw.ellipse([x - 7*s, eye_y - 2*s, x - 3*s, eye_y + 2*s], fill=COLORS['ink'])
        draw.ellipse([x + 3*s, eye_y - 2*s, x + 7*s, eye_y + 2*s], fill=COLORS['ink'])
        draw.ellipse([x - 6*s, eye_y - 1*s, x - 4*s, eye_y + 1*s], fill=COLORS['white'])
        draw.ellipse([x + 4*s, eye_y - 1*s, x + 6*s, eye_y + 1*s], fill=COLORS['white'])
    elif expression == 'wide-eyed':
        draw.ellipse([x - 8*s, eye_y - 3*s, x - 2*s, eye_y + 3*s], fill=COLORS['ink'])
        draw.ellipse([x + 2*s, eye_y - 3*s, x + 8*s, eye_y + 3*s], fill=COLORS['ink'])
    elif expression == 'asymmetric-smile':
        draw.ellipse([x - 7*s, eye_y - 2*s, x - 3*s, eye_y + 2*s], fill=COLORS['ink'])
        draw.ellipse([x + 3*s, eye_y - 2*s, x + 7*s, eye_y + 2*s], fill=COLORS['ink'])
    else:  # furrowed or default
        draw.ellipse([x - 7*s, eye_y - 2*s, x - 3*s, eye_y + 2*s], fill=COLORS['ink'])
        draw.ellipse([x + 3*s, eye_y - 2*s, x + 7*s, eye_y + 2*s], fill=COLORS['ink'])

    # Mouth based on expression
    mouth_y = y - 15 * s
    if expression == 'asymmetric-smile':
        # Asymmetric Smile: one corner rises
        draw.arc([x - 6*s, mouth_y - 3*s, x + 8*s, mouth_y + 3*s], 0, 180,
                 fill=COLORS['ink'], width=int(2*s))
    elif expression == 'furrowed':
        draw.line([x - 5*s, mouth_y, x + 5*s, mouth_y], fill=COLORS['ink'], width=int(2*s))
    else:
        draw.line([x - 4*s, mouth_y, x + 4*s, mouth_y], fill=COLORS['ink'], width=int(2*s))

    # Furrowed brow lines
    if expression == 'furrowed':
        draw.line([x - 8*s, y - 32*s, x - 3*s, y - 30*s], fill=COLORS['ink'], width=int(2*s))
        draw.line([x + 8*s, y - 32*s, x + 3*s, y - 30*s], fill=COLORS['ink'], width=int(2*s))

    # Arms
    arm_width = int(8 * s)
    draw.line([x - 15*s, y + 10*s, x - 25*s, y + 40*s], fill=COLORS['coat'], width=arm_width)
    draw.line([x + 15*s, y + 10*s, x + 25*s, y + 40*s], fill=COLORS['coat'], width=arm_width)

    # Hands
    hand_r = int(4 * s)
    draw.ellipse([x - 25*s - hand_r, y + 40*s - hand_r, x - 25*s + hand_r, y + 40*s + hand_r],
                 fill=COLORS['skin'])
    draw.ellipse([x + 25*s - hand_r, y + 40*s - hand_r, x + 25*s + hand_r, y + 40*s + hand_r],
                 fill=COLORS['skin'])

    # Brass Compass (Signature Prop)
    compass_x = x + 25 * s
    compass_y = y + 45 * s
    compass_r = int(6 * s)
    draw.ellipse([compass_x - compass_r, compass_y - compass_r, compass_x + compass_r, compass_y + compass_r],
                 fill=COLORS['gold'], outline=COLORS['ink'], width=int(2*s))
    # Compass needle
    draw.line([compass_x, compass_y, compass_x + 3*s, compass_y - 5*s], fill=COLORS['red'], width=int(2*s))


def draw_caption(draw, text, frame):
    draw.rectangle([0, CAPTION_Y_MIN, W, CAPTION_Y_MAX], fill=(0, 0, 0))
    lines = textwrap.wrap(text, width=34) or [text]
    caption = '\n'.join(lines)
    bbox = draw.multiline_textbbox((0, 0), caption, font=FONT_CAPTION, spacing=10, align='center')
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    text_x = (W - text_w) // 2
    text_y = (CAPTION_Y_MIN + CAPTION_Y_MAX) // 2 - text_h // 2
    draw.multiline_text((text_x, text_y), caption, font=FONT_CAPTION, fill=COLORS['white'], spacing=10, align='center')


def draw_title(draw, frame):
    """Draw title card."""
    draw.rectangle([0, 0, W, H], fill=(0, 0, 0))

    title1 = "The Mapmaker"
    title2 = "of Impossible Places"
    subtitle = "A Code-Only Animated Short"

    # Title
    bbox1 = draw.textbbox((0, 0), title1, font=FONT_BOLD)
    draw.text(((W - (bbox1[2] - bbox1[0])) // 2, int(H * 0.4)), title1, font=FONT_BOLD, fill=COLORS['gold'])

    bbox2 = draw.textbbox((0, 0), title2, font=FONT_BOLD)
    draw.text(((W - (bbox2[2] - bbox2[0])) // 2, int(H * 0.45)), title2, font=FONT_BOLD, fill=COLORS['gold'])

    # Subtitle
    bbox3 = draw.textbbox((0, 0), subtitle, font=FONT_REGULAR)
    draw.text(((W - (bbox3[2] - bbox3[0])) // 2, int(H * 0.55)), subtitle, font=FONT_REGULAR, fill=COLORS['white'])


def camera_drift(img, frame):
    zoom = 1.035 + 0.012 * (0.5 + 0.5 * math.sin(frame * 0.035))
    inverse = 1.0 / zoom
    center_x = (W - W * inverse) / 2 + 3.0 * math.sin(frame * 0.17)
    center_y = (H - H * inverse) / 2 + 2.0 * math.cos(frame * 0.13)
    return img.transform(
        (W, H),
        Image.Transform.AFFINE,
        (inverse, 0, center_x, 0, inverse, center_y),
        resample=Image.Resampling.BICUBIC,
    )


def render_frame(frame):
    """Render a single frame."""
    global ANIMATION_FRAME
    ANIMATION_FRAME = frame
    img = Image.new('RGB', (W, H), (0, 0, 0))
    draw = ImageDraw.Draw(img)
    beat = next((index for index, item in enumerate(BEATS) if item['start_frame'] <= frame < item['end_frame']), len(BEATS) - 1)
    local_frame = frame - BEATS[beat]['start_frame']

    if beat == 0:
        # Beat 1: Study establishing shot
        draw_study(draw, frame)
        char_x = int(W * 0.25 + local_frame * 0.8)
        draw_mapmaker(draw, char_x, int(H * 0.43), 3.0, 'side-eye')
        draw_caption(draw, "In the quiet corners of forgotten atlases...", frame)
    elif beat == 1:
        # Beat 2: Map close-up
        draw_study(draw, frame)
        draw_mapmaker(draw, int(W * 0.68), int(H * 0.43), 3.0, 'wide-eyed')
        draw_caption(draw, "...he mapped places that were never there.", frame)
    elif beat == 2:
        # Beat 3: City emerging from map
        draw_study(draw, frame)
        # Draw impossible city (Perimeter Blocks)
        for i in range(5):
            bx = int(W * 0.2 + i * W * 0.12)
            bh = int(H * 0.15 + math.sin(frame * 0.05 + i) * 20)
            draw.rectangle([bx, int(H * 0.5) - bh, bx + int(W * 0.1), int(H * 0.5)],
                           fill=COLORS['purple'], outline=COLORS['ink'], width=3)
        draw_mapmaker(draw, int(W * 0.5), int(H * 0.43), 3.2, 'furrowed')
        draw_caption(draw, "A city built on a creation myth...", frame)
    elif beat == 3:
        # Beat 4: Infinite street loop (Gridiron Plan)
        draw_study(draw, frame)
        # Draw street grid
        for i in range(4):
            y = int(H * 0.3 + i * H * 0.1)
            draw.line([0, y, W, y], fill=COLORS['ink'], width=4)
            x = int(W * 0.2 + i * W * 0.15)
            draw.line([x, int(H * 0.2), x, int(H * 0.8)], fill=COLORS['ink'], width=4)
        draw_mapmaker(draw, int(W * 0.5), int(H * 0.43), 3.2, 'side-eye')
        draw_caption(draw, "Streets that loop back on themselves...", frame)
    elif beat == 4:
        # Beat 5: Impossible landscape (U-Shaped Valley)
        # Sky gradient (Warm Palette sunset)
        for y in range(int(H * 0.6)):
            t = y / (H * 0.6)
            r = int(45 + t * (212 - 45))
            g = int(27 + t * (165 - 27))
            b = int(78 + t * (116 - 78))
            draw.line([0, y, W, y], fill=(r, g, b))

        # Mountains
        mountain_points = [
            (0, int(H * 0.6)),
            (int(W * 0.2), int(H * 0.3)),
            (int(W * 0.4), int(H * 0.5)),
            (int(W * 0.6), int(H * 0.25)),
            (int(W * 0.8), int(H * 0.45)),
            (W, int(H * 0.35)),
            (W, int(H * 0.6)),
        ]
        draw.polygon(mountain_points, fill=COLORS['shadow2'], outline=COLORS['ink'], width=4)

        draw_mapmaker(draw, int(W * 0.5), int(H * 0.43), 3.2, 'wide-eyed')
        draw_caption(draw, "And a horizon that shouldn't exist.", frame)
    elif beat == 5:
        # Beat 6: Close-up, direct address (warmer lighting)
        draw_study(draw, frame)
        # Warm overlay
        overlay = Image.new('RGBA', (W, H), (212, 165, 116, 50))
        img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
        draw = ImageDraw.Draw(img)
        draw_mapmaker(draw, int(W * 0.5), int(H * 0.43), 4.0, 'asymmetric-smile')
        draw_caption(draw, "The mapmaker knew: some places...", frame)
    elif beat == 6:
        # Beat 7: Compass reveal with magical glow
        draw_study(draw, frame)
        # Magical glow
        glow_radius = 100 + int(math.sin(frame * 0.2) * 20)
        glow_x, glow_y = int(W * 0.7), int(H * 0.5)
        for r in range(glow_radius, 0, -10):
            alpha = int(150 * (1 - r / glow_radius))
            overlay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            od = ImageDraw.Draw(overlay)
            od.ellipse([glow_x - r, glow_y - r, glow_x + r, glow_y + r],
                       fill=(201, 162, 39, alpha))
            img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
        draw = ImageDraw.Draw(img)
        draw_mapmaker(draw, int(W * 0.5), int(H * 0.43), 3.6, 'side-eye')
        draw_caption(draw, "...are real, if you know where to look.", frame)
    else:
        # Beat 8: Title reveal
        draw_study(draw, frame)
        draw_mapmaker(draw, int(W * 0.3), int(H * 0.43), 3.2, 'asymmetric-smile')

        # Title text
        title1 = "The Mapmaker"
        title2 = "of Impossible Places"
        bbox1 = draw.textbbox((0, 0), title1, font=FONT_BOLD)
        draw.text(((W - (bbox1[2] - bbox1[0])) // 2, int(H * 0.25)), title1, font=FONT_BOLD, fill=COLORS['gold'])
        bbox2 = draw.textbbox((0, 0), title2, font=FONT_BOLD)
        draw.text(((W - (bbox2[2] - bbox2[0])) // 2, int(H * 0.3)), title2, font=FONT_BOLD, fill=COLORS['gold'])
        draw_caption(draw, "The Mapmaker of Impossible Places.", frame)

    return camera_drift(img, frame)


def main():
    # Create directories
    os.makedirs(FRAMES_DIR, exist_ok=True)
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(AUDIO_PATH), exist_ok=True)

    print(f"Rendering {TOTAL_FRAMES} frames at {W}x{H}...")

    # Render frames
    for frame in range(TOTAL_FRAMES):
        img = render_frame(frame)
        frame_path = os.path.join(FRAMES_DIR, f"frame_{frame:04d}.png")
        img.save(frame_path)
        if frame % 60 == 0:
            print(f"  Rendered frame {frame}/{TOTAL_FRAMES}")

    print("Frames rendered. Encoding video with ffmpeg...")

    # Encode with ffmpeg
    ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()

    cmd = [
        ffmpeg_path,
        '-y',  # Overwrite output
        '-framerate', str(FPS),
        '-i', os.path.join(FRAMES_DIR, 'frame_%04d.png'),
        '-i', AUDIO_PATH,
        '-c:v', 'libx264',
        '-preset', 'slow',
        '-crf', '17',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-movflags', '+faststart',
        '-shortest',
        VIDEO_PATH
    ]

    print(f"Running: {' '.join(cmd)}")
    result = subprocess.run(cmd, capture_output=True, text=True)

    if result.returncode == 0:
        print(f"Video created: {VIDEO_PATH}")
        # Get file size
        size_mb = os.path.getsize(VIDEO_PATH) / (1024 * 1024)
        print(f"File size: {size_mb:.1f} MB")
    else:
        print(f"Error encoding video:")
        print(result.stderr)


if __name__ == '__main__':
    main()
