FROM jenkins/jenkins:lts-jdk21
USER root
RUN apt-get update && apt-get install -y curl python3-venv \
 && curl -fsSL https://get.docker.com | sh \
 && curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
 && apt-get install -y nodejs \
 && python3 -m venv /opt/az && /opt/az/bin/pip install azure-cli \
 && ln -s /opt/az/bin/az /usr/local/bin/az
