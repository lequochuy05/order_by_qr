import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const testDir = dirname(fileURLToPath(import.meta.url));
const readRepo = (relativePath) => readFileSync(resolve(testDir, '../../..', relativePath), 'utf8');
const readFrontend = (relativePath) => readFileSync(resolve(testDir, '../..', relativePath), 'utf8');

test('frontend exposes Admin TOTP 2FA endpoints and supports TOTP/recovery login UI', () => {
  const authService = readFrontend('src/entities/session/api/authService.js');
  assert.match(authService, /get2faStatus:\s*async\s*\(\)\s*=>\s*api\.get\('\/auth\/2fa\/status'\)/);
  assert.match(authService, /setupTotp:\s*async\s*\(currentPassword\)\s*=>/);
  assert.match(authService, /confirmTotp:\s*async\s*\(code\)\s*=>/);
  assert.match(authService, /disableTotp:\s*async\s*\(currentPassword,\s*code\)\s*=>/);

  const twoFactorForm = readFrontend('src/features/auth/ui/LoginTwoFactorForm.jsx');
  assert.match(twoFactorForm, /twoFactorMethod\s*=\s*'EMAIL_OTP'/);
  assert.match(twoFactorForm, /Dùng mã khôi phục/);
  assert.match(twoFactorForm, /replace\(\/\[\^A-Z0-9-\]\/g,\s*''\)/);
  assert.match(twoFactorForm, /isTotp\s*\?\s*\(/);

  const loginPage = readFrontend('src/pages/auth/LoginPage.jsx');
  assert.match(loginPage, /twoFactorMethod:\s*method/);
  assert.match(loginPage, /twoFactorData\.twoFactorMethod\s*!==\s*'TOTP'/);
  assert.match(loginPage, /\[A-Za-z0-9\]\{4\}\[\\s-\]\?\[A-Za-z0-9\]\{4\}/);

  const totpSection = readFrontend('src/features/profile-management/ui/ProfileTotpSection.jsx');
  assert.match(totpSection, /QRCodeSVG/);
  assert.match(totpSection, /const isAdmin = role === 'ADMIN'/);
  assert.match(totpSection, /if \(!isAdmin\)\s*\{\s*return null;/);

  const profileMgmt = readFrontend('src/features/profile-management/ui/ProfileManagement.jsx');
  assert.match(profileMgmt, /user\?\.role === 'ADMIN'/);
  assert.match(profileMgmt, /<ProfileTotpSection/);
});

test('CSP img-src allows local QR PNG endpoint and map tiles without re-adding dead domains', () => {
  const vercel = readFrontend('vercel.json');
  const nginx = readFrontend('nginx.conf');
  assert.match(
    vercel,
    /img-src 'self' data: blob: https:\/\/res\.cloudinary\.com https:\/\/api\.wqros\.app https:\/\/tiles\.openfreemap\.org;/,
  );
  assert.match(
    nginx,
    /img-src 'self' data: blob: https:\/\/res\.cloudinary\.com https:\/\/api\.wqros\.app https:\/\/tiles\.openfreemap\.org http:\/\/localhost:8080;/,
  );
});

test('CI workflows pin GitHub Actions to full SHAs with job-level permissions', () => {
  for (const workflow of ['.github/workflows/ci.yml', '.github/workflows/ios-build.yml']) {
    const content = readRepo(workflow);
    const usesMatches = [...content.matchAll(/uses:\s*([^\s]+)/g)];
    assert.ok(usesMatches.length > 0, `${workflow} must contain uses entries`);
    for (const [, ref] of usesMatches) {
      assert.match(ref, /@[0-9a-f]{40}$/, `${workflow} action must be pinned to a 40-char SHA: ${ref}`);
    }
  }
  const ci = readRepo('.github/workflows/ci.yml');
  const topLevelPerms = ci.split('jobs:')[0];
  assert.doesNotMatch(topLevelPerms, /packages:\s*write/);

  const ios = readRepo('.github/workflows/ios-build.yml');
  const iosTopPerms = ios.split('jobs:')[0];
  assert.doesNotMatch(iosTopPerms, /contents:\s*write/);
});

test('Dockerfiles pin all base images by sha256 digest and backups support encryption', () => {
  for (const dockerfile of ['Dockerfile', 'frontend/Dockerfile']) {
    const content = readRepo(dockerfile);
    const fromMatches = [...content.matchAll(/^FROM\s+(\S+)/gm)];
    assert.ok(fromMatches.length >= 2, `${dockerfile} should have multi-stage FROM directives`);
    for (const [, image] of fromMatches) {
      assert.match(image, /@sha256:[0-9a-f]{64}$/, `${dockerfile} image must be digest-pinned: ${image}`);
    }
  }

  const backupScript = readRepo('scripts/backup-postgres.sh');
  const restoreScript = readRepo('scripts/restore-postgres.sh');
  assert.match(backupScript, /umask 077/);
  assert.match(backupScript, /BACKUP_REQUIRE_ENCRYPTION/);
  assert.match(backupScript, /openssl enc -aes-256-cbc -pbkdf2/);
  assert.match(restoreScript, /umask 077/);
  assert.match(restoreScript, /openssl enc -d -aes-256-cbc -pbkdf2/);
});
