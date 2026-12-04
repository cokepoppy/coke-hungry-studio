#!/usr/bin/env python3
"""Rebuild the selected frame ledger and native-size diagnostics for pass 06."""

import hashlib
import json
from pathlib import Path

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
SOURCE_ROOT = Path('/private/tmp/rotate-rings-level10-dense')
SOURCE_MANIFEST = SOURCE_ROOT / 'manifest.json'
LATER_SOURCE_ROOT = Path('/private/tmp/rotate-rings-later-overview')
LATER_SOURCE_MANIFEST = LATER_SOURCE_ROOT / 'manifest.json'
LOCAL_REPORT = HERE / 'touch-replay.json'
SOURCE_VIDEO = Path('/private/tmp/rotate-rings-source-720p60.mp4')
SERVICE_WORKER_REPORT = Path(__file__).with_name('service-worker-replay.json')

FRAME_NOTES = {
    185.0: ('Level 10 opening: score 0, eight pieces.', 0, 8),
    186.6: ('Orange hook has cleared; score 100.', 100, 7),
    189.5: ('Bottom red rail has cleared; score 200.', 200, 6),
    194.9: ('Blue/cyan pair begins its clear fade; score jumps to 400.', 400, 4),
    195.8: ('Blue/cyan pair is gone; four pieces remain at score 400.', 400, 4),
    198.8: ('Green center has cleared; score 500.', 500, 3),
    200.9: ('Violet north has cleared; score 600.', 600, 2),
    202.4: ('Rose east and violet south begin their final clear; score 800.', 800, 0),
    203.0: ('Board is empty at score 800 before the result reveal.', 800, 0),
    203.7: ('Level Complete ribbon and trophy are visible.', 800, 0),
    204.5: ('Result score 800 and Level 11 button are visible.', 800, 0),
    205.0: ('Stable Level 10 result: score 800, next button Level 11.', 800, 0),
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def image_metrics(source_path: Path, local_path: Path) -> dict:
    source = Image.open(source_path).convert('RGB')
    local = Image.open(local_path).convert('RGB')
    if source.size != local.size:
        raise ValueError(f'Image sizes differ: {source.size} and {local.size}')
    diff = ImageChops.difference(source, local)
    channels = diff.get_flattened_data()
    total = len(channels) * 3
    absolute_sum = sum(sum(pixel) for pixel in channels)
    near_fraction = sum(max(pixel) <= 16 for pixel in channels) / len(channels)
    board_source = source.crop((0, 330, source.width, 1050))
    board_local = local.crop((0, 330, local.width, 1050))
    board_diff = ImageChops.difference(board_source, board_local)
    board_channels = board_diff.get_flattened_data()
    board_mae = sum(sum(pixel) for pixel in board_channels) / (len(board_channels) * 3)
    return {
        'dimensions_px': list(source.size),
        'full_frame_rgb_mae_0_255': round(absolute_sum / total, 4),
        'full_frame_max_channel_delta_le_16_fraction': round(near_fraction, 6),
        'board_y330_1050_rgb_mae_0_255': round(board_mae, 4),
        'interpretation': 'Image diagnostics only; no value here is a game-fidelity percentage.',
    }


manifest = json.loads(SOURCE_MANIFEST.read_text())
source_frames = {round(frame['requested_seconds'], 1): frame for frame in manifest['frames']}
later_manifest = json.loads(LATER_SOURCE_MANIFEST.read_text())
later_frames = {round(frame['requested_seconds'], 1): frame for frame in later_manifest['frames']}
local_report = json.loads(LOCAL_REPORT.read_text())
service_worker_report = json.loads(SERVICE_WORKER_REPORT.read_text())
if sha256(SOURCE_VIDEO) != local_report['source']['sourceVideoSha256']:
    raise ValueError('Source MP4 does not match the recorded source SHA-256')
if manifest['source_sha256'] != local_report['source']['sourceVideoSha256']:
    raise ValueError('Extracted frame manifest does not reference the recorded source MP4')
if not service_worker_report['offlineNavigationSucceeded']:
    raise ValueError('Service-worker offline navigation did not succeed')
if sha256(HERE / 'local-offline-level-1-588x1280.png') != service_worker_report['offline']['screenshotSha256']:
    raise ValueError('Offline screenshot SHA-256 mismatch')
for record in local_report['local']['screenshots'].values():
    if sha256(HERE / record['filename']) != record['sha256']:
        raise ValueError(f"Screenshot SHA-256 mismatch: {record['filename']}")
if later_manifest['source_sha256'] != local_report['source']['sourceVideoSha256']:
    raise ValueError('Level 11 checkpoint manifest does not reference the recorded source MP4')
local_names = {
    185.0: 'opening',
    186.6: 'afterAmberHook',
    189.5: 'afterRoseRail',
    194.9: 'afterBlueCyanPair',
    195.8: 'afterBlueCyanPair',
    198.8: 'afterGreenCenter',
    200.9: 'afterVioletNorth',
    202.4: 'afterRoseVioletPair',
    203.0: 'afterRoseVioletPair',
    203.7: 'result',
    204.5: 'result',
    205.0: 'result',
}

selected = []
for time_s, (observation, score, pieces) in FRAME_NOTES.items():
    source = source_frames[round(time_s, 1)]
    local_key = local_names[time_s]
    local = local_report['local']['screenshots'][local_key]
    local_file = HERE / local['filename']
    source_file = SOURCE_ROOT / source['filename']
    if sha256(source_file) != source['png_sha256']:
        raise ValueError(f"Source PNG SHA-256 mismatch: {source['filename']}")
    selected.append({
        'time_s': time_s,
        'source_pts': source['source_pts'],
        'source_timescale': manifest['source_time_scale'],
        'actual_seconds': source['actual_seconds'],
        'source_png': str(source_file),
        'source_png_sha256': source['png_sha256'],
        'visible_source_state': observation,
        'source_score': score,
        'source_pieces_after_state_or_fade': pieces,
        'local_state_key': local_key,
        'local_png': local['filename'],
        'local_png_sha256': local['sha256'],
    })

opening_source = SOURCE_ROOT / source_frames[185.0]['filename']
opening_local = HERE / local_report['local']['screenshots']['opening']['filename']
result_source = SOURCE_ROOT / source_frames[204.5]['filename']
result_local = HERE / local_report['local']['screenshots']['result']['filename']
stable_pair_source = SOURCE_ROOT / source_frames[195.8]['filename']
stable_pair_local = HERE / local_report['local']['screenshots']['afterBlueCyanPair']['filename']
level11_source_frame = later_frames[210.0]
level11_source_path = LATER_SOURCE_ROOT / level11_source_frame['filename']
if sha256(level11_source_path) != level11_source_frame['png_sha256']:
    raise ValueError('Level 11 source PNG SHA-256 mismatch')
level11_local = HERE / local_report['local']['screenshots']['nextLevel']['filename']

data = {
    'source_video': {
        'url': local_report['source']['url'],
        'attribution': local_report['source']['attribution'],
        'path': str(SOURCE_VIDEO),
        'sha256': local_report['source']['sourceVideoSha256'],
        'dimensions_px': manifest['source_natural_size'],
        'fps': 60,
        'time_scale': manifest['source_time_scale'],
        'extractor': '/Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift (AVFoundation, zero seek tolerance)',
        'extraction': {
            'command': 'swift /Users/shangguanchenhuan/Documents/home2025/coke-solitaire-master/tools/extract_video_window.swift /private/tmp/rotate-rings-source-720p60.mp4 185 205 0.1 /private/tmp/rotate-rings-level10-dense',
            'sample_interval_s': 0.1,
            'sample_count': manifest['frame_count'],
            'source_manifest_path': str(SOURCE_MANIFEST),
            'source_manifest_sha256': sha256(SOURCE_MANIFEST),
            'all_sample_png_hashes_and_pts_are_in_external_manifest': True,
        'level11_checkpoint_manifest_path': str(LATER_SOURCE_MANIFEST),
        'level11_checkpoint_manifest_sha256': sha256(LATER_SOURCE_MANIFEST),
        },
        'selected_frames': selected,
    },
    'local_capture': {
        'browser': local_report['local']['browser'],
        'viewport_css_px': local_report['local']['viewportCssPx'],
        'device_pixel_ratio': local_report['local']['dpr'],
        'screenshot_px': local_report['local']['screenshotPx'],
        'touch_replay_json_sha256': sha256(LOCAL_REPORT),
        'source_audio_sha256': local_report['source']['sourceAudioSha256'],
        'source_audio_limit': local_report['source']['sourceAudioLimit'],
    },
    'service_worker_check': {
        'report_path': SERVICE_WORKER_REPORT.name,
        'report_sha256': sha256(SERVICE_WORKER_REPORT),
        'active_cache': service_worker_report['online']['caches'],
        'offline_navigation_succeeded': service_worker_report['offlineNavigationSucceeded'],
        'offline_screenshot': 'local-offline-level-1-588x1280.png',
        'offline_screenshot_sha256': service_worker_report['offline']['screenshotSha256'],
    },
    'native_size_comparisons': {
        'opening_source_185s_vs_local_level10_opening': image_metrics(opening_source, opening_local),
        'stable_after_blue_cyan_source_195_8s_vs_local_after_group_release': image_metrics(stable_pair_source, stable_pair_local),
        'result_source_204_5s_vs_local_level10_result': image_metrics(result_source, result_local),
        'level11_source_210s_vs_local_after_touch_transition': image_metrics(level11_source_path, level11_local),
    },
    'source_level11_transition_checkpoint': {
        'time_s': 210.0,
        'source_pts': level11_source_frame['source_pts'],
        'source_timescale': later_manifest['source_time_scale'],
        'source_png': str(level11_source_path),
        'source_png_sha256': level11_source_frame['png_sha256'],
        'visible_state': 'Level 11, score 0, eight pieces',
        'local_png': local_report['local']['screenshots']['nextLevel']['filename'],
        'local_png_sha256': local_report['local']['screenshots']['nextLevel']['sha256'],
    },
    'source_contact_sheets_external': [
        '/private/tmp/rotate-rings-l10-185-190-contact.jpg',
        '/private/tmp/rotate-rings-l10-190-195-contact.jpg',
        '/private/tmp/rotate-rings-l10-195-200-contact.jpg',
        '/private/tmp/rotate-rings-l10-200-205-contact.jpg',
    ],
    'caveat': 'The source media is 60fps, but this pass inspected every 0.1 seconds (every sixth frame), with exact decoded PTS and hashes for selected PNGs. It does not identify exact original touch coordinates or prove whole-game fidelity.',
}

(HERE / 'frame-ledger.json').write_text(json.dumps(data, indent=2) + '\n')
checksum_paths = sorted(HERE.glob('local-*.png')) + [
    HERE / 'README.md',
    HERE / 'touch-replay.mjs',
    HERE / 'touch-replay.json',
    HERE / 'build_evidence.py',
    HERE / 'frame-ledger.json',
    HERE / 'service-worker-replay.mjs',
    HERE / 'service-worker-replay.json',
]
(HERE / 'SHA256SUMS').write_text(''.join(f'{sha256(path)}  {path.name}\n' for path in checksum_paths))
print(json.dumps(data['native_size_comparisons'], indent=2))
