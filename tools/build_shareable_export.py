from __future__ import annotations

import re
import subprocess
from pathlib import Path

PROJECT = Path('/home/ubuntu/musicstream')
OUTPUT = Path('/home/ubuntu/Streama_production_source_flattened_latest.txt')
EXCLUDED_DIRS = {'node_modules', '.git', '.manus-logs', 'dist', 'build', 'coverage', 'presentation', 'presentation_risograph'}
EXCLUDED_SUFFIXES = {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.mp3', '.mp4', '.mov', '.wav', '.zip', '.tar', '.gz', '.pdf', '.ppt', '.pptx', '.woff', '.woff2', '.ttf', '.otf', '.pem', '.key', '.crt', '.p12', '.pfx'}
EXCLUDED_NAMES = {'.project-config.json'}


def tracked_files() -> list[Path]:
    result = subprocess.run(
        ['git', 'ls-files', '-z'],
        cwd=PROJECT,
        check=True,
        capture_output=True,
    )
    paths = []
    for raw in result.stdout.split(b'\0'):
        if not raw:
            continue
        relative = Path(raw.decode('utf-8'))
        if relative.name in EXCLUDED_NAMES or relative.name.startswith('.env'):
            continue
        if any(part in EXCLUDED_DIRS for part in relative.parts):
            continue
        if relative.suffix.lower() in EXCLUDED_SUFFIXES:
            continue
        paths.append(relative)
    return paths


def is_text(data: bytes) -> bool:
    return b'\0' not in data


SENSITIVE_ASSIGNMENT = re.compile(
    r'(?P<name>[A-Za-z0-9_.-]*(?:SECRET|TOKEN|PASSWORD|API_KEY|PRIVATE_KEY|apiKey|apiSecret|clientSecret|accessToken)[A-Za-z0-9_.-]*)\s*(?P<separator>[:=])'
)


def redact_sensitive_assignments(text: str) -> str:
    redacted = []
    for line in text.splitlines(keepends=True):
        match = SENSITIVE_ASSIGNMENT.search(line)
        if match:
            ending = '\n' if line.endswith('\n') else ''
            redacted.append(
                f"{line[:match.start('name')]}{match.group('name')}{match.group('separator')} <REDACTED_FOR_SHAREABLE_EXPORT>{ending}"
            )
        else:
            redacted.append(line)
    return ''.join(redacted)


def main() -> None:
    paths = tracked_files()
    parts = [
        '# Streama Production Source — Secret-Free, Non-Runnable Export\n',
        '# Generated from the latest committed Streama project state.\n',
        '# This file is for review and handoff only; it is intentionally not executable.\n',
        '# Copyright (c) 2026 Zachary Lafontaine. All rights reserved.\n',
        '# Licensing and permitted use are governed by LICENSE.md and the project terms.\n',
        '# Excluded: credentials, environment files, project configuration, dependencies, caches, builds, binaries, archives, and presentation assets.\n',
        '\n',
    ]
    included = 0
    for relative in paths:
        absolute = PROJECT / relative
        try:
            data = absolute.read_bytes()
        except OSError:
            continue
        if not is_text(data):
            continue
        text = redact_sensitive_assignments(data.decode('utf-8', errors='replace'))
        parts.extend([
            '\n' + '=' * 100 + '\n',
            f'FILE: {relative.as_posix()}\n',
            '=' * 100 + '\n',
            text,
            '\n',
        ])
        included += 1
    parts.insert(6, f'# Included text files: {included}\n')
    OUTPUT.write_text(''.join(parts), encoding='utf-8')
    print(f'Wrote {OUTPUT} with {included} labeled text files and {OUTPUT.stat().st_size} bytes')


if __name__ == '__main__':
    main()
