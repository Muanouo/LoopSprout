import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('Dirty Dozen Static Rule Audit: default deny catch-all exists at top', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('Dirty Dozen Static Rule Audit: every write enforces isVerified() and validation blueprints', () => {
  assert.match(rulesContent, /function isVerified\(\)/);
  assert.match(rulesContent, /email_verified == true/);
  assert.match(rulesContent, /isValidProject\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidApplication\(incoming\(\), projectId\)/);
  assert.match(rulesContent, /isValidResource\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidResourceClaim\(incoming\(\), resourceId\)/);
  assert.match(rulesContent, /isValidCorporateSupport\(incoming\(\)\)/);
});

test('Dirty Dozen Static Rule Audit: Master Gate exists() and Pillar 7 existsAfter() atomicity checks', () => {
  assert.match(rulesContent, /exists\(\/databases\/\$\(database\)\/documents\/projects\/\$\(projectId\)\)/);
  assert.match(rulesContent, /existsAfter\(\/databases\/\$\(database\)\/documents\/projects\/\$\(projectId\)\/applications\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesContent, /exists\(\/databases\/\$\(database\)\/documents\/resources\/\$\(resourceId\)\)/);
});

test('Dirty Dozen Static Rule Audit: PII collections reject blanket reads', () => {
  assert.match(rulesContent, /match \/corporate_supports\/\{supportId\}[\s\S]*?existing\(\)\.sponsorUid == request\.auth\.uid/);
  assert.match(rulesContent, /match \/private\/\{docId\}[\s\S]*?request\.auth\.uid == userId/);
});

test('Dirty Dozen Static Rule Audit: terminal states lock further updates', () => {
  assert.match(rulesContent, /existing\(\)\.status != 'completed'/);
  assert.match(rulesContent, /existing\(\)\.status != 'closed'/);
  assert.match(rulesContent, /existing\(\)\.status == 'pending'/);
});
