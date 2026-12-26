// ============================================================
// scripts/start-dev.js  — Cross-platform dev launcher
// Works on Windows, macOS, and Linux.
// Usage:
//   node scripts/start-dev.js            → LAN mode
//   node scripts/start-dev.js --tunnel   → ngrok tunnel
//   node scripts/start-dev.js --clear    → LAN + clear cache
// ============================================================

const { spawn } = require('child_process');
const os = require('os');
const path = require('path');
const fs = require('fs');

const isWindows = os.platform() === 'win32';
const useTunnel = process.argv.includes('--tunnel');
const clearCache = process.argv.includes('--clear');
const useAndroid = process.argv.includes('--android');

// ── Android SDK auto-detection ──────────────────────────────
function findAndroidSdk() {
  if (process.env.ANDROID_HOME) return process.env.ANDROID_HOME;
  if (process.env.ANDROID_SDK_ROOT) return process.env.ANDROID_SDK_ROOT;

  const home = os.homedir();
  const candidates = isWindows
    ? [
        path.join(home, 'AppData', 'Local', 'Android', 'Sdk'),
        'C:\\Android\\Sdk',
      ]
    : os.platform() === 'darwin'
    ? [
        path.join(home, 'Library', 'Android', 'sdk'),
        '/usr/local/share/android-sdk',
      ]
    : [
        path.join(home, 'Android', 'Sdk'),
        '/opt/android-sdk',
      ];

  return candidates.find(fs.existsSync) || null;
}

// ── LAN IP detection ─────────────────────────────────────────
function getLanIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// ── Setup environment ─────────────────────────────────────────
const env = { ...process.env };

const androidSdk = findAndroidSdk();
if (androidSdk) {
  env.ANDROID_HOME = androidSdk;
  env.ANDROID_SDK_ROOT = androidSdk;
  const platformTools = path.join(androidSdk, 'platform-tools');
  const emulatorPath = path.join(androidSdk, 'emulator');
  const sep = isWindows ? ';' : ':';
  env.PATH = [platformTools, emulatorPath, env.PATH].join(sep);
}

const lanIP = getLanIP();
if (!useTunnel) {
  env.REACT_NATIVE_PACKAGER_HOSTNAME = lanIP;
}

// ── Display banner ────────────────────────────────────────────
const mode = useTunnel ? 'TUNNEL (ngrok)' : `LAN  — ${lanIP}:8081`;
const sdkStatus = androidSdk ? `✔ ${androidSdk.slice(0, 28)}` : '✘ Non trouvé (voir scripts/setup-android.js)';

console.log('');
console.log('╔══════════════════════════════════════════╗');
console.log('║    Leon Inspection SARL — Dev Server     ║');
console.log('╠══════════════════════════════════════════╣');
console.log(`║  OS:      ${os.platform().padEnd(29)}║`);
console.log(`║  Mode:    ${mode.padEnd(29)}║`);
console.log(`║  SDK:     ${sdkStatus.padEnd(29)}║`);
console.log('╚══════════════════════════════════════════╝');
console.log('');

// ── Build Expo args ───────────────────────────────────────────
const expoArgs = ['expo', 'start'];
if (useTunnel) expoArgs.push('--tunnel', 'ngrok');
if (useAndroid) expoArgs.push('--android');
if (clearCache) expoArgs.push('-c');

// ── Spawn Expo (cross-platform) ───────────────────────────────
// Use a single string command with shell:true to avoid deprecation
// warning about unescaped args, and to work on all platforms.
const command = ['npx', ...expoArgs].join(' ');
const child = spawn(command, [], {
  stdio: 'inherit',
  shell: true,
  env,
});

child.on('error', (err) => {
  console.error('\n❌ Erreur de lancement:', err.message);
  if (err.code === 'ENOENT') {
    console.error('   → npx introuvable. Vérifiez que Node.js est bien installé.');
  }
  process.exit(1);
});

child.on('close', (code) => process.exit(code ?? 0));
