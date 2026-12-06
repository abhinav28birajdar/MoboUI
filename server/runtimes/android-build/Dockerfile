FROM gradle:8.10.2-jdk17
ARG ACCEPT_ANDROID_SDK_LICENSES
USER root
ENV ANDROID_HOME=/opt/android
ENV PATH=$ANDROID_HOME/cmdline-tools/pinned/bin:$PATH
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl unzip python3 && rm -rf /var/lib/apt/lists/*
RUN test "$ACCEPT_ANDROID_SDK_LICENSES" = yes && \
    mkdir -p "$ANDROID_HOME/cmdline-tools" && \
    curl --fail --show-error --silent --location https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -o /tmp/sdk.zip && \
    unzip -q /tmp/sdk.zip -d /tmp/sdk && \
    mv /tmp/sdk/cmdline-tools "$ANDROID_HOME/cmdline-tools/pinned" && rm -rf /tmp/sdk /tmp/sdk.zip && \
    yes | sdkmanager --licenses >/dev/null && \
    sdkmanager 'platform-tools' 'platforms;android-35' 'build-tools;35.0.0'
WORKDIR /opt/moboui
COPY project.py build.py templates.json ./
RUN mkdir /opt/moboui-gradle /tmp/warm && chown gradle:gradle /opt/moboui-gradle /tmp/warm
USER gradle
RUN python3 -c 'import json; from pathlib import Path; from project import load_json; projects = json.load(open("templates.json")); [(load_json(Path("/tmp/warm") / name, files)) for name, files in projects.items()]' && \
    for project in java kotlin compose; do GRADLE_USER_HOME=/opt/moboui-gradle gradle --no-daemon --console=plain -p "/tmp/warm/$project" :app:assembleDebug || exit; done && \
    rm -rf /tmp/warm
ENTRYPOINT ["python3", "-B", "/opt/moboui/build.py"]
