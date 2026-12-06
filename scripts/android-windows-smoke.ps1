param(
    [string]$Sdk = $(if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA/Android/Sdk" }),
    [string]$Avd = 'Pixel_9_Pro',
    [int]$Port = 5580
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$adb = Join-Path $Sdk 'platform-tools/adb.exe'
$emulator = Join-Path $Sdk 'emulator/emulator.exe'
$platform = Join-Path $Sdk 'platforms/android-35/android.jar'
$buildTools = Get-ChildItem (Join-Path $Sdk 'build-tools') -Directory |
    Where-Object { Test-Path (Join-Path $_.FullName 'aapt2.exe') } |
    Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty FullName
if (!$buildTools -or !(Test-Path $platform)) { throw 'Install Android API 35 and Android SDK Build Tools.' }
if ($Avd -notmatch '^[\w.-]+$' -or $Port -lt 5554 -or $Port -gt 5682 -or $Port % 2) { throw 'Use a valid AVD name and an even emulator console port.' }
$serial = "emulator-$Port"
if ((& $adb devices) -match "^$serial\s" -or (Get-NetTCPConnection -LocalPort $Port, ($Port + 1) -State Listen -ErrorAction SilentlyContinue)) {
    throw "Port $Port is in use. Choose a free emulator port."
}

$scratch = Join-Path ([System.IO.Path]::GetTempPath()) ("moboui-android-smoke-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $scratch, "$scratch/classes", "$scratch/dex" | Out-Null
$timer = [System.Diagnostics.Stopwatch]::StartNew()
$process = Start-Process -FilePath $emulator -ArgumentList @('-avd', $Avd, '-port', $Port, '-read-only',
    '-no-window', '-no-snapshot', '-no-audio', '-no-boot-anim', '-no-metrics') -WindowStyle Hidden -PassThru
try {
    $fixture = Get-Content -Raw (Join-Path $PSScriptRoot '../server/runtimes/android-build/templates.json') | ConvertFrom-Json -AsHashtable
    foreach ($entry in $fixture.java.GetEnumerator()) {
        if (!$entry.Key.StartsWith('app/src/main/')) { continue }
        $path = Join-Path $scratch $entry.Key
        New-Item -ItemType Directory -Force -Path (Split-Path $path) | Out-Null
        $source = if ($entry.Key.EndsWith('/AndroidManifest.xml')) {
            $entry.Value.Replace('<manifest ', '<manifest package="app.moboui.counter" ')
        } else { $entry.Value }
        Set-Content -LiteralPath $path -Value $source -Encoding utf8NoBOM -NoNewline
    }
    $main = "$scratch/app/src/main"
    & "$buildTools/aapt2.exe" compile --dir "$main/res" -o "$scratch/resources.zip"
    & "$buildTools/aapt2.exe" link -o "$scratch/linked.apk" -I $platform --manifest "$main/AndroidManifest.xml" --java $scratch --min-sdk-version 24 --target-sdk-version 34 "$scratch/resources.zip"
    javac --release 8 -cp $platform -d "$scratch/classes" "$scratch/app/moboui/counter/R.java" "$main/java/app/moboui/counter/MainActivity.java"
    $classes = @(Get-ChildItem -Recurse "$scratch/classes" -Filter '*.class' | Select-Object -ExpandProperty FullName)
    & "$buildTools/d8.bat" --lib $platform --min-api 24 --output "$scratch/dex" @classes
    Push-Location "$scratch/dex"
    try { & "$buildTools/aapt.exe" add "$scratch/linked.apk" classes.dex } finally { Pop-Location }
    & "$buildTools/zipalign.exe" -f 4 "$scratch/linked.apk" "$scratch/aligned.apk"
    keytool -genkeypair -keystore "$scratch/test.jks" -storepass mobo-test-pass -keypass mobo-test-pass -alias smoke -keyalg RSA -keysize 2048 -validity 1 -dname 'CN=MoboUI Android Smoke'
    & "$buildTools/apksigner.bat" sign --ks "$scratch/test.jks" --ks-pass pass:mobo-test-pass --out "$scratch/smoke.apk" "$scratch/aligned.apk"

    $booted = ''
    while ($timer.Elapsed.TotalSeconds -lt 180) {
        try { $booted = (& $adb -s $serial shell getprop sys.boot_completed 2>$null).Trim() } catch { $booted = '' }
        if ($booted -eq '1') { break }
        if ($process.HasExited) { throw 'Android Emulator exited during boot.' }
        Start-Sleep -Seconds 2
    }
    if ($booted -ne '1') { throw 'Android Emulator did not finish booting in 180 seconds.' }
    $bootSeconds = [Math]::Round($timer.Elapsed.TotalSeconds, 1)
    & $adb -s $serial install -r "$scratch/smoke.apk"
    & $adb -s $serial shell am start -W -n 'app.moboui.counter/.MainActivity'
    & $adb -s $serial shell uiautomator dump /data/local/tmp/moboui-ui.xml | Out-Null
    [xml]$before = (& $adb -s $serial shell cat /data/local/tmp/moboui-ui.xml) -join "`n"
    $increment = $before.SelectSingleNode('//*[@resource-id="app.moboui.counter:id/increment"]')
    if (!$increment -or !$before.SelectSingleNode('//*[@text="Count: 0"]')) { throw 'Counter app did not attach to the Android UI.' }
    $bounds = [regex]::Matches($increment.bounds, '\d+') | ForEach-Object { [int]$_.Value }
    $x = [int](($bounds[0] + $bounds[2]) / 2)
    $y = [int](($bounds[1] + $bounds[3]) / 2)
    & $adb -s $serial shell input tap $x $y
    & $adb -s $serial shell uiautomator dump /data/local/tmp/moboui-ui.xml | Out-Null
    [xml]$after = (& $adb -s $serial shell cat /data/local/tmp/moboui-ui.xml) -join "`n"
    if (!$after.SelectSingleNode('//*[@text="Count: 1"]')) { throw 'Android input did not update the counter.' }
    & $adb -s $serial shell screencap -p /data/local/tmp/moboui-screen.png
    & $adb -s $serial pull /data/local/tmp/moboui-screen.png "$scratch/screen.png"
    $png = [System.IO.File]::ReadAllBytes("$scratch/screen.png")
    if ($png.Length -lt 24 -or [BitConverter]::ToString($png, 0, 8) -ne '89-50-4E-47-0D-0A-1A-0A') {
        throw 'Android did not return a PNG screenshot.'
    }
    Write-Output "WHPX Android smoke passed. Device readiness observed in ${bootSeconds}s. Tap changed Count: 0 to Count: 1. Screenshot: $($png.Length) bytes."
}
finally {
    try { & $adb -s $serial emu kill 2>$null | Out-Null } catch {}
    if (!$process.WaitForExit(8000)) { Stop-Process -Id $process.Id -ErrorAction SilentlyContinue }
}
