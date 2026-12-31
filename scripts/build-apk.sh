#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SDK_DIR="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
if [[ -d "${SDK_DIR}/build-tools/35.0.0" ]]; then
  BUILD_TOOLS="${SDK_DIR}/build-tools/35.0.0"
else
  BUILD_TOOLS="$(ls -d "${SDK_DIR}/build-tools/"* | sort -V | tail -n 1)"
fi
if [[ -f "${SDK_DIR}/platforms/android-35/android.jar" ]]; then
  PLATFORM_JAR="${SDK_DIR}/platforms/android-35/android.jar"
else
  PLATFORM_JAR="$(ls "${SDK_DIR}/platforms/android-"*/android.jar | sort -V | tail -n 1)"
fi

WORK_DIR="${ROOT_DIR}/android-build"
GEN_DIR="${WORK_DIR}/gen"
OBJ_DIR="${WORK_DIR}/obj"
RES_DIR="${WORK_DIR}/res"
ASSETS_DIR="${WORK_DIR}/assets/www"
DEX_DIR="${WORK_DIR}/dex"
APK_UNSIGNED="${WORK_DIR}/unsigned.apk"
APK_ALIGNED="${WORK_DIR}/aligned.apk"
APK_OUT="${ROOT_DIR}/viranna-notes.apk"

KEYSTORE="${HOME}/.android/viranna-notes.jks"
KEY_ALIAS="viranna"
KEY_PASS="${VIRANNA_KEY_PASS:-virannanotes2026}"

rm -rf "${WORK_DIR}"
mkdir -p "${GEN_DIR}" "${OBJ_DIR}" "${RES_DIR}" "${ASSETS_DIR}" "${DEX_DIR}"

echo "1) Generating launcher icons..."
cp -r "${ROOT_DIR}/android/res/"* "${RES_DIR}/"
python3 - <<EOF
from PIL import Image
import os
src = Image.open("${ROOT_DIR}/public/icon-512.png").convert("RGBA")
densities = [
    ("mipmap-mdpi", 48),
    ("mipmap-hdpi", 72),
    ("mipmap-xhdpi", 96),
    ("mipmap-xxhdpi", 144),
    ("mipmap-xxxhdpi", 192),
]
for folder, size in densities:
    out_dir = os.path.join("${RES_DIR}", folder)
    os.makedirs(out_dir, exist_ok=True)
    src.resize((size, size), Image.Resampling.LANCZOS).save(
        os.path.join(out_dir, "ic_launcher.png"), "PNG", optimize=True
    )
EOF

echo "2) Copying built web app assets..."
cp -r "${ROOT_DIR}/dist/"* "${ASSETS_DIR}/"

echo "3) Compiling and linking Android resources with aapt2..."
"${BUILD_TOOLS}/aapt2" compile --dir "${RES_DIR}" -o "${WORK_DIR}/resources.zip"
"${BUILD_TOOLS}/aapt2" link \
  -o "${APK_UNSIGNED}" \
  -I "${PLATFORM_JAR}" \
  --manifest "${ROOT_DIR}/android/AndroidManifest.xml" \
  -A "${WORK_DIR}/assets" \
  --java "${GEN_DIR}" \
  "${WORK_DIR}/resources.zip" \
  --auto-add-overlay

echo "4) Compiling Java sources..."
javac --release 11 \
  -classpath "${PLATFORM_JAR}" \
  -d "${OBJ_DIR}" \
  $(find "${GEN_DIR}" "${ROOT_DIR}/android/src" -name "*.java")

echo "5) Converting bytecode to classes.dex with d8..."
"${BUILD_TOOLS}/d8" \
  --release \
  --min-api 24 \
  --lib "${PLATFORM_JAR}" \
  --output "${DEX_DIR}" \
  $(find "${OBJ_DIR}" -name "*.class")

echo "6) Packaging classes.dex into APK..."
cp "${DEX_DIR}/classes.dex" "${WORK_DIR}/classes.dex"
(
  cd "${WORK_DIR}"
  zip -u "${APK_UNSIGNED}" classes.dex >/dev/null
)

echo "7) Aligning APK with zipalign..."
"${BUILD_TOOLS}/zipalign" -f -p 4 "${APK_UNSIGNED}" "${APK_ALIGNED}"

echo "8) Signing APK with apksigner..."
if [[ ! -f "${KEYSTORE}" ]]; then
  mkdir -p "$(dirname "${KEYSTORE}")"
  keytool -genkeypair \
    -keystore "${KEYSTORE}" \
    -alias "${KEY_ALIAS}" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass "${KEY_PASS}" \
    -keypass "${KEY_PASS}" \
    -dname "CN=Viranna Notes, OU=App, O=Viranna Notes, L=India, ST=MH, C=IN"
fi

"${BUILD_TOOLS}/apksigner" sign \
  --ks "${KEYSTORE}" \
  --ks-key-alias "${KEY_ALIAS}" \
  --ks-pass "pass:${KEY_PASS}" \
  --key-pass "pass:${KEY_PASS}" \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "${APK_OUT}" \
  "${APK_ALIGNED}"

echo "9) Verifying APK..."
"${BUILD_TOOLS}/apksigner" verify --print-certs "${APK_OUT}"
ls -lh "${APK_OUT}"
echo "Done: ${APK_OUT}"
