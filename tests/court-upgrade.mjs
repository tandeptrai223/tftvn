import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const upgrade = readFileSync(new URL('../src/components/CourtUpgrade.tsx', import.meta.url), 'utf8');
const arena = readFileSync(new URL('../src/components/ArenaScene.tsx', import.meta.url), 'utf8');
const palace = readFileSync(new URL('../src/components/Palace.tsx', import.meta.url), 'utf8');

for (const name of [
  'Sân gạch mộc',
  'Viền đồng · đèn son',
  'Lan can ngọc',
  'Trống đồng · cờ hội',
  'Điện ngọc rực sáng',
]) assert.ok(upgrade.includes(name), `missing court grade: ${name}`);

assert.match(upgrade, /grade >= 2[\s\S]*Lantern/);
assert.match(upgrade, /grade >= 3[\s\S]*court-grade-rails|grade >= 3[\s\S]*rail-/);
assert.match(upgrade, /grade >= 4[\s\S]*Drum/);
assert.match(upgrade, /grade >= 5[\s\S]*halo/);
assert.match(upgrade, /length: 9/);
assert.match(upgrade, /không đổi sức mạnh PvP/);
assert.match(arena, /<CourtGradeDecor grade=\{grade\} \/>/);
assert.match(arena, /<ArenaBoard id=\{id\} grade=\{grade\}/);
assert.match(palace, /preview=\{previewGrade\} onPreview=\{setPreviewGrade\} hideStage/);
assert.match(palace, /CourtShrine court=\{court\} grade=\{previewGrade\}/);
// Lobby preview must be the real court taken out of the game: Palace renders
// ArenaCourtPreview, which mounts the real ArenaBoard inside the shared
// CourtWorld (same decor/landscape/grade decor as the match). No miniature.
assert.ok(!/CourtModel3D/.test(upgrade + palace + arena), 'miniature CourtModel3D must be gone');
assert.match(palace, /import \{ArenaCourtPreview\} from '\.\/ArenaScene'/);
assert.match(palace, /<ArenaCourtPreview courtId=\{court\} grade=\{grade\}\/>/);
assert.match(arena, /export function CourtWorld/);
assert.match(arena, /export function ArenaCourtPreview/);
assert.match(arena, /<CourtWorld id=\{courtId\} grade=\{grade\} lite=\{false\}>[\s\S]*<ArenaBoard[\s\S]*roster=\{\[\]\}/);
assert.match(arena, /<CourtWorld id=\{id\} grade=\{grade\} lite=\{lite\}>[\s\S]*<ArenaBoard id=\{id\} grade=\{grade\}/);

// Landscape around the court: cumulative — each grade keeps the previous
// scenery and only adds props, in both the lobby preview and the match.
assert.match(upgrade, /export function CourtLandscape/);
assert.match(upgrade, /grade >= 2[\s\S]*LotusPond/);
assert.match(upgrade, /grade >= 3[\s\S]*VillageHall/);
assert.match(upgrade, /grade >= 4[\s\S]*FestivalFlag position=\{\[-6\.9/);
assert.match(upgrade, /grade >= 5[\s\S]*torusGeometry args=\{\[9\.6/);
assert.match(arena, /<CourtLandscape grade=\{grade\} \/>/);
assert.match(arena, /<CourtGradeDecor grade=\{grade\} \/>/);
assert.match(arena, /courtSky\[clampCourtGrade\(grade\) - 1\]\.bg/);
assert.ok(!/19 \+ grade/.test(upgrade), 'grass apron must not resize between grades (additive only)');

console.log('Court grades 1-5, real-court lobby preview (ArenaBoard+CourtWorld), bench-safe decor, cumulative landscape and cosmetic-only copy OK');
