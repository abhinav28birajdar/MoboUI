FROM ubuntu:20.04

ENV DEBIAN_FRONTEND="noninteractive"

# Install prerequisites
RUN apt-get update && apt-get install -y curl git unzip xz-utils zip libglu1-mesa

# Download and install Flutter SDK
RUN git clone https://github.com/flutter/flutter.git -b stable /usr/local/flutter
ENV PATH="/usr/local/flutter/bin:/usr/local/flutter/bin/cache/dart-sdk/bin:${PATH}"

# Run flutter doctor to download Dart SDK and basic tools
RUN flutter doctor

# Create base project
WORKDIR /app
RUN flutter create my_app
WORKDIR /app/my_app

# Expose web server port
EXPOSE 8080

# Command to run flutter web server
CMD ["flutter", "run", "-d", "web-server", "--web-hostname", "0.0.0.0", "--web-port", "8080"]
