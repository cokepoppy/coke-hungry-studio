#!/usr/bin/env python3
"""Rebuild source-frame ledger and same-size result-screen metrics for pass 07."""

import hashlib
import json
from pathlib import Path
from statistics import median

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
SOURCE_VIDEO = Path('/private/tmp/rotate-rings-source-720p60.mp4')
SOURCE_AUDIO = Path('/private/tmp/rotate-rings-source-audio.m4a')
RESULT_SOURCE_ROOT = Path('/private/tmp/rotate-rings-pass7-results-60fps')
RESULT_MANIFEST_PATH = RESULT_SOURCE_ROOT / 'manifest.json'
CLEAR_SOURCE_ROOT = Path('/private/tmp/rotate-rings-level10-dense')
CLEAR_MANIFEST_PATH = CLEAR_SOURCE_ROOT / 'manifest.json'
TOUCH_REPORT_PATH = HERE / 'touch-replay.json'
SW_REPORT_PATH = HERE / 'service-worker-replay.json'


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def image_metrics(source_path: Path, local_path: Path) -> dict:
    source = Image.open(source_path).convert('RGB')
    local = Image.open(local_path).convert('RGB')
    if source.size != local.size:
        raise ValueError(f'Image sizes differ: {source.size} and {local.size}')
    pixels = ImageChops.difference(source, local).get_flattened_data()
    count = source.width * source.height
    sums = [0, 0, 0]
    close = 0
    for pixel in pixels:
        sums[0] += pixel[0]
        sums[1] += pixel[1]
        sums[2] += pixel[2]
        close += max(pixel) <= 16
    return {
        'dimensions_px': list(source.size),
        'full_frame_rgb_mae_0_255': round(sum(sums) / (count * 3), 4),
        'full_frame_max_channel_delta_le_16_fraction': round(close / count, 6),
        'interpretation': 'Image diagnostics only; this is not a game-fidelity percentage.',
    }


def patch_metrics(source: Image.Image, local: Image.Image, rect: tuple[int, int, int, int]) -> dict:
    source_patch = source.crop(rect)
    local_patch = local.crop(rect)
    diff = ImageChops.difference(source_patch, local_patch)
    pixels_source = list(source_patch.get_flattened_data())
    pixels_local = list(local_patch.get_flattened_data())
    deltas = list(diff.get_flattened_data())
    medians_source = [round(median(pixel[channel] for pixel in pixels_source), 2) for channel in range(3)]
    medians_local = [round(median(pixel[channel] for pixel in pixels_local), 2) for channel in range(3)]
    mae = sum(sum(pixel) for pixel in deltas) / (len(deltas) * 3)
    median_delta = sum(abs(a - b) for a, b in zip(medians_source, medians_local)) / 3
    return {
        'rect_xyxy_px': list(rect),
        'source_rgb_median': medians_source,
        'local_rgb_median': medians_local,
        'median_rgb_delta_mean': round(median_delta, 4),
        'patch_rgb_mae_0_255': round(mae, 4),
    }


touch_report = json.loads(TOUCH_REPORT_PATH.read_text())
sw_report = json.loads(SW_REPORT_PATH.read_text())
result_manifest = json.loads(RESULT_MANIFEST_PATH.read_text())
clear_manifest = json.loads(CLEAR_MANIFEST_PATH.read_text())

source_video_hash = sha256(SOURCE_VIDEO)
source_audio_hash = sha256(SOURCE_AUDIO)
if source_video_hash != touch_report['source']['sourceVideoSha256']:
    raise ValueError('Source video SHA-256 does not match the touch report')
if source_audio_hash != touch_report['source']['sourceAudioSha256']:
    raise ValueError('Source audio SHA-256 does not match the touch report')
for manifest in (result_manifest, clear_manifest):
    if manifest['source_sha256'] != source_video_hash:
        raise ValueError('A frame manifest points at a different source video')

if not sw_report['offlineNavigationSucceeded']:
    raise ValueError('Service-worker offline reload did not succeed')
offline_png = HERE / 'local-offline-level-1-588x1280.png'
if sha256(offline_png) != sw_report['offline']['screenshotSha256']:
    raise ValueError('Offline screenshot hash does not match its replay report')
for record in touch_report['local']['screenshots'].values():
    path = HERE / record['filename']
    if sha256(path) != record['sha256']:
        raise ValueError(f"Local screenshot SHA-256 mismatch: {record['filename']}")

result_frames = {round(frame['requested_seconds'], 6): frame for frame in result_manifest['frames']}
clear_frames = {round(frame['requested_seconds'], 6): frame for frame in clear_manifest['frames']}
selected = [
    (clear_manifest, clear_frames, CLEAR_SOURCE_ROOT, CLEAR_MANIFEST_PATH, 202.4, 'Final pair begins its clear; score is 800.'),
    (result_manifest, result_frames, RESULT_SOURCE_ROOT, RESULT_MANIFEST_PATH, 203.5, 'Trophy enters the result transition.'),
    (result_manifest, result_frames, RESULT_SOURCE_ROOT, RESULT_MANIFEST_PATH, 203.7, 'Trophy and Level Complete ribbon are visible.'),
    (result_manifest, result_frames, RESULT_SOURCE_ROOT, RESULT_MANIFEST_PATH, 204.0, 'Score label/value are visible.'),
    (result_manifest, result_frames, RESULT_SOURCE_ROOT, RESULT_MANIFEST_PATH, 204.5, 'Stable result; Level 11 button is visible.'),
    (result_manifest, result_frames, RESULT_SOURCE_ROOT, RESULT_MANIFEST_PATH, 204.9, 'Stable result remains on screen.'),
]
source_records = []
for manifest, by_time, root, manifest_path, time_s, event in selected:
    frame = by_time[round(time_s, 6)]
    path = root / frame['filename']
    if sha256(path) != frame['png_sha256']:
        raise ValueError(f"Source frame PNG hash mismatch: {path}")
    source_records.append({
        'time_s': frame['actual_seconds'],
        'source_pts': frame['source_pts'],
        'time_scale': manifest['source_time_scale'],
        'manifest_path_external': str(manifest_path),
        'manifest_sha256': sha256(manifest_path),
        'frame_filename': frame['filename'],
        'frame_png_sha256': frame['png_sha256'],
        'observed_event': event,
    })

source_result_path = RESULT_SOURCE_ROOT / result_frames[204.5]['filename']
source_image = Image.open(source_result_path).convert('RGB')
before_path = HERE / 'local-level-10-result-before-588x1280.png'
after_path = HERE / touch_report['local']['screenshots']['result']['filename']
before_image = Image.open(before_path).convert('RGB')
after_image = Image.open(after_path).convert('RGB')
patches = {
    'top_band': (0, 0, 588, 80),
    'left_blank_margin': (0, 300, 32, 1100),
    'right_blank_margin': (556, 300, 588, 1100),
    'bottom_band': (0, 1160, 588, 1280),
}
patch_diagnostics = {}
for name, rect in patches.items():
    patch_diagnostics[name] = {
        'before': patch_metrics(source_image, before_image, rect),
        'after': patch_metrics(source_image, after_image, rect),
    }

timing = {
    'source': {
        'last_pair_clear_score_frame_s': 202.4,
        'ribbon_visible_frame_s': 203.7,
        'score_visible_frame_s': 204.0,
        'stable_result_frame_s': 204.5,
        'last_pair_score_to_ribbon_s': round(203.7 - 202.4, 3),
        'last_pair_score_to_score_details_s': round(204.0 - 202.4, 3),
    },
    'local': {
        'browser': touch_report['local']['browser'],
        'measured_dom_reveal_events': touch_report['replay']['revealEvents'],
        'result_ribbon_probe': touch_report['local']['states']['resultRibbon'],
        'result_details_probe': touch_report['local']['states']['result'],
        'note': 'Times are measured from the last CDP gameplay touch release; the first probe confirms the ribbon interval and the second confirms score details are visible.',
    },
}

evidence = {
    'pass': 7,
    'scope': 'Level 10 result background and reveal timing only.',
    'source': {
        'official_listing': 'https://play.google.com/store/apps/details?id=com.nebula.rotaterings',
        'publisher_site': 'https://www.hurelax.com/',
        'publisher_site_limit': 'The public page provided no readable game-specific rules in this review.',
        'video_url': touch_report['source']['url'],
        'video_attribution': touch_report['source']['attribution'],
        'video_path_external': str(SOURCE_VIDEO),
        'video_sha256': source_video_hash,
        'video_dimensions_px': result_manifest['source_natural_size'],
        'video_fps': 60,
        'video_time_scale': result_manifest['source_time_scale'],
        'result_window_frame_count': result_manifest['frame_count'],
        'result_window_manifest_sha256': sha256(RESULT_MANIFEST_PATH),
        'result_transition_frames': source_records,
        'audio_path_external': str(SOURCE_AUDIO),
        'audio_sha256': source_audio_hash,
        'audio_limit': touch_report['source']['sourceAudioLimit'],
    },
    'change': {
        'visual': 'Celebration overlay changed from a green radial wash to a flat warm charcoal translucent shade, matching the source result-screen field.',
        'result_reveal': 'Level 10 result ribbon delay is 785 ms after the clear completes; score details appear 300 ms after the ribbon. Other levels retain existing delays.',
        'basis': 'The final pair scores at 202.4 s; the ribbon/trophy is visible at 203.7 s and score details at 204.0 s in the 60 fps source capture.',
    },
    'timing': timing,
    'native_size_comparisons': {
        'source_frame': {
            'time_s': 204.5,
            'source_pts': result_frames[204.5]['source_pts'],
            'source_png_sha256': result_frames[204.5]['png_sha256'],
        },
        'before': {
            'local_png': before_path.name,
            'local_png_sha256': sha256(before_path),
            'full_frame': image_metrics(source_result_path, before_path),
        },
        'after': {
            'local_png': after_path.name,
            'local_png_sha256': sha256(after_path),
            'full_frame': image_metrics(source_result_path, after_path),
        },
        'background_patches': patch_diagnostics,
        'interpretation': 'The MAE and patch statistics document this screen pair only. They are not a percentage match or evidence for whole-game coverage.',
    },
    'touch_replay': {
        'report': TOUCH_REPORT_PATH.name,
        'report_sha256': sha256(TOUCH_REPORT_PATH),
        'viewport_css_px': touch_report['local']['viewportCssPx'],
        'device_pixel_ratio': touch_report['local']['dpr'],
        'screenshot_px': touch_report['local']['screenshotPx'],
        'input_method': touch_report['replay']['method'],
        'level10_score_path': [event.get('resultingScore') for event in touch_report['replay']['touchEvents'] if event.get('pieceId')],
        'level11_transition': {
            'level': touch_report['local']['states']['nextLevel']['level'],
            'score': touch_report['local']['states']['nextLevel']['score'],
            'pieces': len(touch_report['local']['states']['nextLevel']['pieces']),
            'screenshot_png_sha256': touch_report['local']['screenshots']['nextLevel']['sha256'],
        },
        'runtime_errors': touch_report['replay']['runtimeErrors'],
        'physical_android_test': False,
    },
    'offline_check': {
        'report': SW_REPORT_PATH.name,
        'report_sha256': sha256(SW_REPORT_PATH),
        'active_cache': sw_report['online']['caches'],
        'offline_navigation_succeeded': sw_report['offlineNavigationSucceeded'],
        'screenshot': offline_png.name,
        'screenshot_sha256': sha256(offline_png),
    },
    'discrepancies': [
        'Result trophy and wings, ribbon proportions/placement, score typography, particle shape/trajectory, and remaining light spill still differ from the source.',
        'The source video is third-party and only shows a small slice of the campaign; exact official Level 10 rules and unseen levels are not published here.',
        'Levels 5–8 and later campaign coverage, exact 3D ring/material physics, complete result animation, and source music/effect stems remain unverified.',
        'Touch capture is Chrome 158 mobile CDP emulation at 392×853 CSS px / DPR 1.5, not a physical Android device.',
    ],
    'fidelity_status': 'NOT PASSED: evidence is limited to a Level 10 result-screen correction and replay, not the whole game.',
}

(HERE / 'frame-ledger.json').write_text(json.dumps(evidence, indent=2, ensure_ascii=False) + '\n')
checksum_paths = sorted(HERE.glob('local-*.png')) + [
    HERE / 'README.md',
    HERE / 'touch-replay.mjs',
    TOUCH_REPORT_PATH,
    HERE / 'build_evidence.py',
    HERE / 'frame-ledger.json',
    HERE / 'service-worker-replay.mjs',
    SW_REPORT_PATH,
]
(HERE / 'SHA256SUMS').write_text(''.join(f'{sha256(path)}  {path.name}\n' for path in checksum_paths))
print(json.dumps(evidence['native_size_comparisons'], indent=2))
