// Run with: node --test tests/safe-html.test.mjs   (Node 22.7+, no dependencies)
import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, safePhotoURL, avatarHTML } from '../safe-html.js';

test('escapeHtml escapes quotes as well as tags', () => {
    assert.equal(escapeHtml(`<b> & "x" 'y'`), '&lt;b&gt; &amp; &quot;x&quot; &#39;y&#39;');
});

test('escapeHtml turns missing values into an empty string', () => {
    assert.equal(escapeHtml(undefined) + escapeHtml(null), '');
});

test('safePhotoURL keeps https URLs', () => {
    assert.equal(safePhotoURL('https://i.imgur.com/a.png', 'Al'), 'https://i.imgur.com/a.png');
});

test('safePhotoURL replaces anything else with the initials avatar', () => {
    for (const url of ['http://x.test/a.png', 'javascript:alert(1)', 'data:image/png;base64,AA', 'not a url', '', undefined]) {
        assert.match(safePhotoURL(url, 'Al'), /^https:\/\/ui-avatars\.com\/api\/\?name=Al&/);
    }
});

test('avatarHTML keeps hostile values inside their attributes', () => {
    const html = avatarHTML('https://i.imgur.com/x" onerror="alert(1)', 'Al" onload="alert(1)', 'author-avatar');
    assert.equal(html.match(/"/g).length, 6); // only the quotes around src, alt and class
});
