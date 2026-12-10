# Throwaway image for the software factory tools test. Nothing from the host is mounted.
FROM node:22-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends git curl ca-certificates unzip python3 python3-venv jq && rm -rf /var/lib/apt/lists/*
RUN npm install -g @anthropic-ai/claude-code
RUN useradd -m -s /bin/bash tester
USER tester
WORKDIR /home/tester
ENV PATH="/home/tester/.bun/bin:/home/tester/.local/bin:${PATH}"
RUN curl -fsSL https://bun.sh/install | bash
RUN curl -LsSf https://astral.sh/uv/install.sh | sh
# Public repo, pinned so every arm starts from the same commit.
RUN git clone https://github.com/aiengineerinsights/aiengineerinsights.github.io.git base \
 && cd base && git checkout aa8509f && npm install --no-audit --no-fund
RUN git config --global user.email "tester@example.invalid" && git config --global user.name "tester"
