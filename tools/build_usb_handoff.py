from __future__ import annotations

import os
import re
import subprocess
import zipfile
from datetime import datetime, timezone
from pathlib import Path

PROJECT = Path('/home/ubuntu/musicstream')
OUTPUT = Path('/home/ubuntu/Streama_USB_Production_Handoff.zip')
STAGE = Path('/home/ubuntu/streama_usb_handoff_stage')
EXCLUDED_DIRS = {
    '.git', '.manus-logs', 'node_modules', 'dist', 'build', 'coverage',
    '.cache', '.vite', '.turbo', 'presentation', 'presentation_risograph',
    '__pycache__', '.pytest_cache', '.mypy_cache',
}
EXCLUDED_SUFFIXES = {
    '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.mp3', '.mp4', '.mov',
    '.wav', '.zip', '.tar', '.gz', '.pdf', '.ppt', '.pptx', '.woff', '.woff2',
    '.ttf', '.otf', '.pem', '.key', '.crt', '.p12', '.pfx', '.sqlite', '.db',
}
EXCLUDED_NAMES = {
    '.project-config.json', 'package-lock.json', 'yarn.lock', '.DS_Store',
}
SENSITIVE_ASSIGNMENT = re.compile(
    r'(?P<name>[A-Za-z0-9_.-]*(?:SECRET|TOKEN|PASSWORD|API_KEY|PRIVATE_KEY|ACCESS_KEY|CLIENT_SECRET|apiKey|apiSecret|clientSecret|accessToken)[A-Za-z0-9_.-]*)\s*(?P<separator>[:=])'
)


def excluded(relative: Path) -> bool:
    if any(part in EXCLUDED_DIRS for part in relative.parts):
        return True
    if relative.name in EXCLUDED_NAMES or relative.name.startswith('.env'):
        return True
    if relative.suffix.lower() in EXCLUDED_SUFFIXES:
        return True
    return False


def candidate_files() -> list[Path]:
    result: list[Path] = []
    for root, dirs, files in os.walk(PROJECT):
        root_path = Path(root)
        dirs[:] = [d for d in dirs if d not in EXCLUDED_DIRS]
        for filename in files:
            absolute = root_path / filename
            relative = absolute.relative_to(PROJECT)
            if excluded(relative):
                continue
            result.append(relative)
    return sorted(set(result), key=lambda p: p.as_posix())


def redact(text: str) -> str:
    output: list[str] = []
    for line in text.splitlines(keepends=True):
        match = SENSITIVE_ASSIGNMENT.search(line)
        if match:
            ending = '\n' if line.endswith('\n') else ''
            prefix = line[:match.start('name')]
            output.append(f'{prefix}{match.group("name")}{match.group("separator")} <REDACTED_FOR_USB_HANDOFF>{ending}')
        else:
            output.append(line)
    return ''.join(output)


def is_text(data: bytes) -> bool:
    return b'\0' not in data


def git_summary() -> str:
    status = subprocess.run(['git', 'status', '--short'], cwd=PROJECT, text=True, capture_output=True, check=True).stdout.strip()
    commit = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=PROJECT, text=True, capture_output=True, check=True).stdout.strip()
    return f'Current source commit: {commit}\nWorking-tree status at export time:\n{status or "clean"}\n'


def main() -> None:
    if STAGE.exists():
        subprocess.run(['rm', '-rf', str(STAGE)], check=True)
    STAGE.mkdir(parents=True)
    included: list[str] = []
    for relative in candidate_files():
        source = PROJECT / relative
        try:
            data = source.read_bytes()
        except OSError:
            continue
        if not is_text(data):
            continue
        target = STAGE / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(redact(data.decode('utf-8', errors='replace')), encoding='utf-8')
        included.append(relative.as_posix())

    generated = f'''# Streama USB Production Handoff\n\nGenerated: {datetime.now(timezone.utc).isoformat()}\n\nThis archive contains the latest safe Streama source and deployment handoff materials for transfer to a USB storage drive. It includes application source, server code, client code, schemas, migrations, tests, package manifests, scripts, deployment templates, legal and launch documentation, and current project records.\n\n## Deliberate exclusions\n\nSecrets, environment values, credentials, private provider state, dependencies, caches, logs, local databases, binary media, presentation assets, and generated build directories are excluded. Credential-shaped assignments are redacted as `<REDACTED_FOR_USB_HANDOFF>`. Restore secrets through the secure deployment secret manager; do not place them on the USB drive.\n\n## Deployment truth\n\nThis is a source and deployment handoff archive, not proof of a live production deployment. The current project still requires owner-controlled permanent hosting, provider credentials and webhooks, catalogue/licensing approvals, app-store/device validation, and final LiveKit two-user validation.\n\n## Restoration outline\n\n1. Copy the archive to a trusted deployment workstation and verify its checksum.\n2. Extract the files into a clean working directory.\n3. Install dependencies from `package.json` and the committed `pnpm-lock.yaml`.\n4. Configure secrets only through the secure deployment environment.\n5. Apply the reviewed database migrations through the project’s database workflow.\n6. Run `pnpm release:check` before any production rollout.\n7. Complete the permanent-host, webhook, licensing, device, and LiveKit gates documented in the handoff files.\n\n## Export provenance\n\n{git_summary()}\nIncluded files: {len(included)}\n'''
    (STAGE / 'USB_HANDOFF_README.md').write_text(generated, encoding='utf-8')
    (STAGE / 'EXPORT_FILE_MANIFEST.txt').write_text('\n'.join(included) + '\n', encoding='utf-8')

    if OUTPUT.exists():
        OUTPUT.unlink()
    with zipfile.ZipFile(OUTPUT, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for path in sorted(STAGE.rglob('*')):
            if path.is_file():
                archive.write(path, path.relative_to(STAGE).as_posix())
    print(f'Wrote {OUTPUT} with {len(included)} project files and {OUTPUT.stat().st_size} bytes')


if __name__ == '__main__':
    main()
