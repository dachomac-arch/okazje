// Dopisuje do AndroidManifest uprawnienia i wpisy potrzebne mikrofonowi i mowie.
const fs = require("fs");
const p = "android/app/src/main/AndroidManifest.xml";
let m = fs.readFileSync(p, "utf8");

const perms = [
  "android.permission.INTERNET",
    "android.permission.RECORD_AUDIO",
];
for (const perm of perms) {
  if (!m.includes(`android:name="${perm}"`)) {
    m = m.replace("</manifest>", `    <uses-permission android:name="${perm}" />\n</manifest>`);
  }
}

if (!m.includes("<queries>")) {
  m = m.replace(
    "</manifest>",
    `    <queries>
        <intent><action android:name="android.speech.RecognitionService" /></intent>
        <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>
    </queries>
</manifest>`
  );
}

fs.writeFileSync(p, m);
console.log("AndroidManifest uzupełniony");

// Wersja aplikacji z numeru budowania, żeby każda nowa wersja instalowała się jako aktualizacja.
const g = "android/app/build.gradle";
let b = fs.readFileSync(g, "utf8");
const run = parseInt(process.env.GITHUB_RUN_NUMBER || "1", 10);
b = b.replace(/versionCode \d+/, `versionCode ${run}`).replace(/versionName "[^"]*"/, `versionName "1.${run}"`);
fs.writeFileSync(g, b);
console.log("Wersja", run);

// Stały klucz podpisu: każda kolejna wersja instaluje się jako aktualizacja.
const ks = require("path").resolve("keystore/debug.keystore").replace(/\\/g, "/");
let bg = fs.readFileSync(g, "utf8");
if (!bg.includes("signingConfigs.stala")) {
  bg += `
android {
    signingConfigs {
        stala {
            storeFile file("${ks}")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
    }
    buildTypes {
        debug { signingConfig signingConfigs.stala }
        release { signingConfig signingConfigs.stala }
    }
}
`;
  fs.writeFileSync(g, bg);
  console.log("Podpis ustawiony:", ks);
}
