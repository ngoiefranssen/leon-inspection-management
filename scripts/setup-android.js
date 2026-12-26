// ============================================================
// scripts/setup-android.js  — Cross-platform Android SDK setup
// Détecte le SDK Android et configure les variables d'env.
// Usage: node scripts/setup-android.js
// ============================================================

const os = require('os');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const isWindows = os.platform() === 'win32';
const isMac = os.platform() === 'darwin';
const isLinux = os.platform() === 'linux';
const home = os.homedir();

console.log('\n🔍 Détection du SDK Android...\n');

// ── Candidats selon l'OS ──────────────────────────────────────
const SDK_CANDIDATES = isWindows
  ? [
      path.join(home, 'AppData', 'Local', 'Android', 'Sdk'),
      'C:\\Android\\Sdk',
      'C:\\Program Files\\Android\\Sdk',
    ]
  : isMac
  ? [
      path.join(home, 'Library', 'Android', 'sdk'),
      '/usr/local/share/android-sdk',
      '/opt/homebrew/share/android-sdk',
    ]
  : [
      path.join(home, 'Android', 'Sdk'),
      '/opt/android-sdk',
      '/usr/lib/android-sdk',
    ];

// ── Vérification ──────────────────────────────────────────────
let sdkPath = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || null;

if (!sdkPath || !fs.existsSync(sdkPath)) {
  sdkPath = SDK_CANDIDATES.find(fs.existsSync) || null;
}

if (!sdkPath) {
  console.error('❌ SDK Android non trouvé !\n');
  console.log('📥 Installation requise :');
  if (isWindows || isMac) {
    console.log('   1. Téléchargez Android Studio : https://developer.android.com/studio');
    console.log('   2. Installez-le et lancez-le une première fois');
    console.log('   3. Allez dans : SDK Manager → SDK Tools → cochez "Android SDK Platform-Tools"');
    console.log('   4. Relancez : node scripts/setup-android.js\n');
  } else {
    console.log('   sudo apt install android-sdk   # Ubuntu/Debian');
    console.log('   ou téléchargez Android Studio : https://developer.android.com/studio\n');
  }
  process.exit(1);
}

console.log(`✅ SDK Android trouvé : ${sdkPath}\n`);

// ── Vérifier ADB ─────────────────────────────────────────────
const adbPath = path.join(sdkPath, 'platform-tools', isWindows ? 'adb.exe' : 'adb');
if (!fs.existsSync(adbPath)) {
  console.warn('⚠️  ADB non trouvé dans platform-tools.');
  console.log('   → Ouvrez Android Studio > SDK Manager > SDK Tools > Android SDK Platform-Tools\n');
} else {
  try {
    const adbVersion = execSync(`"${adbPath}" version`, { encoding: 'utf8' }).split('\n')[0];
    console.log(`✅ ADB : ${adbVersion}`);
  } catch {
    console.warn('⚠️  ADB trouvé mais ne répond pas.');
  }
}

// ── Instructions pour configurer l'env selon l'OS ─────────────
console.log('\n📋 Configuration des variables d\'environnement :\n');

if (isWindows) {
  console.log('  Exécutez ces commandes dans PowerShell (en tant qu\'admin) :');
  console.log(`  [System.Environment]::SetEnvironmentVariable('ANDROID_HOME', '${sdkPath}', 'User')`);
  console.log(`  [System.Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT', '${sdkPath}', 'User')`);
  console.log(`  $oldPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')`);
  console.log(`  [System.Environment]::SetEnvironmentVariable('Path', "$oldPath;${sdkPath}\\platform-tools", 'User')`);
  console.log('\n  Puis redémarrez le terminal.\n');
} else {
  const shellFile = isMac ? '~/.zshrc' : '~/.bashrc';
  console.log(`  Ajoutez ces lignes dans ${shellFile} :`);
  console.log(`  export ANDROID_HOME="${sdkPath}"`);
  console.log(`  export ANDROID_SDK_ROOT="${sdkPath}"`);
  console.log(`  export PATH="$PATH:${sdkPath}/platform-tools:${sdkPath}/emulator"`);
  console.log(`\n  Puis : source ${shellFile}\n`);
}

console.log('✨ Une fois configuré, relancez : npm run android\n');
