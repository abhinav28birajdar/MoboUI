FROM debian:bookworm-slim
ARG ACCEPT_ANDROID_SDK_LICENSES
ENV ANDROID_HOME=/opt/android \
    ANDROID_AVD_HOME=/home/android/.android/avd \
    HOME=/home/android
ENV PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$ANDROID_HOME/build-tools/35.0.0:$ANDROID_HOME/cmdline-tools/pinned/bin:$PATH
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates curl unzip openjdk-17-jre-headless libgl1 libegl1 libpulse0 \
    libx11-6 libxcb1 libxcomposite1 libxcursor1 libxi6 libxrender1 libxtst6 \
    libxkbcommon0 libdbus-1-3 libnss3 libasound2 && rm -rf /var/lib/apt/lists/*
RUN test "$ACCEPT_ANDROID_SDK_LICENSES" = yes && \
    mkdir -p "$ANDROID_HOME/cmdline-tools" && \
    curl --fail --show-error --silent --location https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -o /tmp/sdk.zip && \
    unzip -q /tmp/sdk.zip -d /tmp/sdk && \
    mv /tmp/sdk/cmdline-tools "$ANDROID_HOME/cmdline-tools/pinned" && rm -rf /tmp/sdk /tmp/sdk.zip && \
    yes | sdkmanager --licenses >/dev/null && \
    sdkmanager 'platform-tools' 'emulator' 'build-tools;35.0.0' 'system-images;android-35;google_apis;x86_64'
RUN useradd --uid 1000 --create-home android
COPY --chmod=755 boot.sh /usr/local/bin/moboui-android-boot
USER 1000:1000
ENTRYPOINT ["/usr/local/bin/moboui-android-boot"]
