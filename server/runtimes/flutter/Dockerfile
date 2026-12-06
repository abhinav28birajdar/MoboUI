FROM ubuntu:24.04
ARG FLUTTER_VERSION=3.38.5
ENV DEBIAN_FRONTEND=noninteractive PUB_CACHE=/opt/pub-cache FLUTTER_SUPPRESS_ANALYTICS=true DART_SUPPRESS_ANALYTICS=true
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates curl unzip xz-utils python3 libglu1-mesa && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch ${FLUTTER_VERSION} https://github.com/flutter/flutter.git /opt/flutter
ENV PATH="/opt/flutter/bin:/opt/flutter/bin/cache/dart-sdk/bin:${PATH}"
RUN flutter config --no-analytics --enable-web && flutter precache --web && flutter create --platforms web --project-name moboui_preview /opt/template
WORKDIR /opt/template
RUN flutter pub get && flutter build web --release --no-pub && chmod -R a+rX /opt/flutter /opt/template /opt/pub-cache && mkdir /input && chown 1000:1000 /input
COPY runtimes/flutter/build.py /opt/build.py
USER 1000:1000
WORKDIR /work
ENTRYPOINT ["python3", "/opt/build.py"]
