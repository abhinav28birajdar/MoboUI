#!/bin/sh
set -eu
test -r /dev/kvm && test -w /dev/kvm
mkdir -p "$ANDROID_AVD_HOME"
adb start-server
printf 'no\n' | avdmanager create avd --force --name moboui --package 'system-images;android-35;google_apis;x86_64'
exec emulator -avd moboui -port 5554 -accel on -gpu swiftshader_indirect \
  -memory 2048 -cores 2 -no-window -no-audio -no-boot-anim -no-snapshot -no-metrics -camera-back none -camera-front none
