import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = '/home/afiq/.gemini/antigravity/scratch/Dunia-Sai-repo';

const PAID_GAMES = [
  { id: 'kenal-jawi', slot: 1, file: 'app/kenal-jawi/index.html' },
  { id: 'kenal-abc', slot: 2, file: 'app/kenal-abc/index.html' },
  { id: 'wira-matematik', slot: 3, file: 'app/wira-matematik/index.html' },
  { id: 'hikayat-sungai', slot: 4, file: 'app/hikayat-sungai/index.html' },
  { id: 'wonder-island', slot: 5, file: 'app/wonder-island/index.html' },
  { id: 'kembara-malaysia', slot: 6, file: 'app/kembara-malaysia/index.html' },
  { id: 'boss-gerai', slot: 8, file: 'app/boss-gerai/index.html' },
  { id: 'street-venture', slot: 8, file: 'app/street-venture/index.html' },
  { id: 'ember-code', slot: 9, file: 'app/ember-code/index.html' },
  { id: 'nakhoda-jawi', slot: 10, file: 'app/nakhoda-jawi/index.html' },
  { id: 'robot-rumble', slot: 11, file: 'app/robot-rumble/index.html' },
  { id: 'robot-rumble-3d', slot: 12, file: 'app/robot-rumble-3d/index.html' },
  { id: 'taman-sekata', slot: 13, file: 'app/taman-sekata/index.html' },
  { id: 'kotak-cilik', slot: 15, file: 'app/kotak-cilik/shared/kc-licence.js', html: 'app/kotak-cilik/index.html' },
  { id: 'ashes-of-the-veyr', slot: 14, html: 'app/ashes-of-the-veyr/index.html', bundleDir: 'app/ashes-of-the-veyr/assets' },
];

test('All 15 paid games inject ds-cloud-license.js and wire DSCloud offline verification & DS-... activation', () => {
  for (const g of PAID_GAMES) {
    const htmlPath = path.join(REPO, g.html || g.file);
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.ok(
      html.includes('/shared/js/ds-cloud-license.js'),
      `${g.id}: missing /shared/js/ds-cloud-license.js script in ${g.html || g.file}`,
    );

    let code = html;
    if (g.bundleDir) {
      const jsName = fs.readdirSync(path.join(REPO, g.bundleDir)).find((f) => f.startsWith('index-') && f.endsWith('.js'));
      assert.ok(jsName, `${g.id}: missing built JS bundle`);
      code = fs.readFileSync(path.join(REPO, g.bundleDir, jsName), 'utf8');
    } else if (g.file && g.file !== g.html) {
      code = fs.readFileSync(path.join(REPO, g.file), 'utf8');
    }

    assert.ok(
      code.includes('DSCloud') && code.includes('getGameInfo'),
      `${g.id}: missing DSCloud.getGameInfo offline startup hook`,
    );
    assert.ok(
      code.includes('activateCode'),
      `${g.id}: missing DSCloud.activateCode in-game DS-... activation hook`,
    );

    // Script execution order check: single-file HTML games must load ds-cloud-license.js BEFORE first DSCloud.getGameInfo call
    if (!g.bundleDir && !g.html) {
      const scriptIdx = html.indexOf('/shared/js/ds-cloud-license.js');
      const hookIdx = html.indexOf('DSCloud.getGameInfo');
      assert.ok(
        scriptIdx >= 0 && hookIdx > scriptIdx,
        `${g.id}: /shared/js/ds-cloud-license.js (idx ${scriptIdx}) MUST appear BEFORE DSCloud.getGameInfo (idx ${hookIdx})`,
      );
    }
  }
});
