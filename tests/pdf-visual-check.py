import json
import pathlib
import shutil
import subprocess
import tempfile

import pymupdf as fitz

ROOT = pathlib.Path(__file__).resolve().parent.parent
WORKBENCH = ROOT / '简历工作台.html'
FIXTURE = ROOT / 'tests' / 'fixtures' / 'workbench-case1.json'
TMP = pathlib.Path(tempfile.mkdtemp(prefix='pdf-visual-'))
OUT = TMP / 'UI精修-PDF目视'
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'

OUT.mkdir(parents=True, exist_ok=True)
html = WORKBENCH.read_text(encoding='utf-8')
fixture = json.loads(FIXTURE.read_text(encoding='utf-8'))

base_style = {
    'layoutPresetId': 'standard',
    'colorThemeId': 'graphite-blue',
    'colorMode': 'block',
    'layout': 'standard',
    'padPreset': 'normal',
    'density': 'balanced',
    'fontFamily': 'yahei',
    'fontScale': 1,
    'lineRatio': 1.65,
    'numHl': True,
    'useCustomColor': False,
    'customTheme': None,
    'colorGroup': 'recommended',
    'showAllThemes': False,
}

LONG_TEXT = '负责合同起草、审查与履行跟踪，参与跨部门项目并持续更新风险台账。'

def make(name, style, long_summary=False, out_dir=OUT):
    boot = json.loads(json.dumps(fixture))
    boot['style'] = dict(base_style, **style)
    if long_summary:
        boot['data']['summary'] = '\n'.join([LONG_TEXT] * 180)
    payload = json.dumps(boot, ensure_ascii=False)
    marker = '<script>\n(function () {'
    if marker not in html:
        raise RuntimeError('main script marker not found')
    injected = (
        '<script id="resume-bootstrap" type="application/json">'
        + payload
        + '</script>\n'
        + marker
    )
    page = html.replace(marker, injected, 1)
    out_dir.mkdir(parents=True, exist_ok=True)
    html_path = TMP / (name + '.html')
    html_path.write_text(page, encoding='utf-8')
    pdf_path = out_dir / (name + '.pdf')
    profile = tempfile.mkdtemp(prefix='edge-pdf-')
    subprocess.run([
        EDGE,
        '--headless',
        '--disable-gpu',
        '--no-pdf-header-footer',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--user-data-dir=' + profile,
        '--print-to-pdf=' + str(pdf_path),
        html_path.as_uri(),
    ], check=True, timeout=90)
    print('wrote', pdf_path.name, pdf_path.stat().st_size)

make('standard-block', {})
make('standard-line', {'colorMode': 'line'})
make('formal-long-block', {'layoutPresetId': 'formal-document', 'layout': 'formal-document', 'colorMode': 'block'}, long_summary=True)

layouts = OUT / 'layouts'
for layout_id in ['standard', 'stable-band', 'career-index', 'project-focus', 'formal-document', 'minimal-space']:
    make('layout-' + layout_id, {'layoutPresetId': layout_id, 'layout': layout_id, 'colorMode': 'block'}, out_dir=layouts)

for pdf in sorted(list(OUT.glob('*.pdf')) + list(layouts.glob('*.pdf'))):
    doc = fitz.open(pdf)
    print(pdf.name, 'pages=', doc.page_count)
    for i, page in enumerate(doc):
        pix = page.get_pixmap(dpi=150)
        pix.save(pdf.parent / (pdf.stem + f'-p{i+1}.png'))

shutil.rmtree(TMP, ignore_errors=True)

