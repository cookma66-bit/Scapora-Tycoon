#!/usr/bin/env bash
# One-time signing setup from a personal GitHub Codespace. Never commit the keystore.
set -euo pipefail
set +x
umask 077
unset GH_TOKEN GITHUB_TOKEN
repo='cookma66-bit/Scapora-Tycoon'
alias='scapora'
cd "$(git rev-parse --show-toplevel)"
keystore="$PWD/scapora-release.jks"
command -v gh >/dev/null
command -v keytool >/dev/null
if ! gh auth status --hostname github.com >/dev/null 2>&1; then
  gh auth login --hostname github.com --web --git-protocol https
fi
names="$(gh secret list --repo "$repo" --json name --jq '.[].name')"
if grep -Eq '^ANDROID_(KEYSTORE_BASE64|STORE_PASSWORD|KEY_ALIAS|KEY_PASSWORD)$' <<< "$names"; then
  echo 'Signing secrets already exist. Stop: never replace an existing signing key blindly.'
  exit 1
fi
if [[ -e "$keystore" ]]; then
  echo 'Existing keystore found. Stop: do not overwrite it.'
  exit 1
fi
git check-ignore -q -- "$keystore" || { echo 'Keystore not ignored by git. Stop.'; exit 1; }
read -r -s -p 'Choose a strong password (at least 12 characters): ' pass; echo
read -r -s -p 'Repeat password: ' pass2; echo
[[ "$pass" == "$pass2" && ${#pass} -ge 12 ]] || { echo 'Passwords differ or too short.'; exit 1; }
unset pass2
trap 'unset pass SCAPORA_SIGN_PASS' EXIT
export SCAPORA_SIGN_PASS="$pass"
keytool -genkeypair -storetype JKS -keystore "$keystore" -alias "$alias" -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Scapora Tycoon' -storepass:env SCAPORA_SIGN_PASS -keypass:env SCAPORA_SIGN_PASS
base64 -w 0 "$keystore" | gh secret set ANDROID_KEYSTORE_BASE64 --repo "$repo"
printf '%s' "$pass" | gh secret set ANDROID_STORE_PASSWORD --repo "$repo"
printf '%s' "$alias" | gh secret set ANDROID_KEY_ALIAS --repo "$repo"
printf '%s' "$pass" | gh secret set ANDROID_KEY_PASSWORD --repo "$repo"
unset pass SCAPORA_SIGN_PASS
echo 'Signing secrets configured. Download scapora-release.jks privately from the Codespace explorer and keep it with the password in a secure backup. Never commit it.'
echo 'Starting the signed release build.'
gh workflow run android.yml --repo "$repo" --ref main
