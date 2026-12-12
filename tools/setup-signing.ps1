# Run on a trusted Windows PC with Java JDK (keytool) and GitHub CLI (gh).
# Private keystore stays outside the repository. Never paste passwords into chat.
$ErrorActionPreference = 'Stop'
$repo = 'cookma66-bit/Scapora-Tycoon'
$alias = 'scapora'
$dir = Join-Path $env:USERPROFILE 'ScaporaTycoonSigning'
$keystore = Join-Path $dir 'scapora-release.jks'
function Assert-Exit([string]$message) {
    if ($LASTEXITCODE -ne 0) { throw $message }
}
Get-Command gh, keytool -ErrorAction Stop | Out-Null
& gh auth status --hostname github.com
Assert-Exit 'Please run gh auth login first.'
$names = & gh secret list --repo $repo --json name --jq '.[].name'
Assert-Exit 'Cannot read repository secret names. Check GitHub access.'
$expected = @('ANDROID_KEYSTORE_BASE64','ANDROID_STORE_PASSWORD','ANDROID_KEY_ALIAS','ANDROID_KEY_PASSWORD')
if (@($names | Where-Object { $_ -in $expected }).Count -gt 0) {
    throw 'Signing secrets already exist (possibly partially). Do not overwrite or rotate a key blindly.'
}
if (Test-Path $keystore) { throw "Existing keystore found at $keystore. Do not overwrite it." }
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$secure = Read-Host 'Choose a strong keystore password (at least 12 characters). Store it safely' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    if ($password.Length -lt 12) { throw 'Password too short.' }
    $env:SCAPORA_LOCAL_SIGN_PASS = $password
    & keytool -genkeypair -storetype JKS -keystore $keystore -alias $alias -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Scapora Tycoon' -storepass:env SCAPORA_LOCAL_SIGN_PASS -keypass:env SCAPORA_LOCAL_SIGN_PASS
    Assert-Exit 'Key generation failed.'
    [Convert]::ToBase64String([IO.File]::ReadAllBytes($keystore)) | & gh secret set ANDROID_KEYSTORE_BASE64 --repo $repo
    Assert-Exit 'Failed to upload keystore secret.'
    $password | & gh secret set ANDROID_STORE_PASSWORD --repo $repo
    Assert-Exit 'Failed to upload store password.'
    $alias | & gh secret set ANDROID_KEY_ALIAS --repo $repo
    Assert-Exit 'Failed to upload key alias.'
    $password | & gh secret set ANDROID_KEY_PASSWORD --repo $repo
    Assert-Exit 'Failed to upload key password.'
    Write-Host "Keep a secure offline backup of $keystore and the password."
    & gh workflow run android.yml --repo $repo --ref main
    Assert-Exit 'Secrets are saved, but starting the workflow failed. Run it manually in Actions.'
} finally {
    Remove-Item Env:SCAPORA_LOCAL_SIGN_PASS -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    $password = $null
}
