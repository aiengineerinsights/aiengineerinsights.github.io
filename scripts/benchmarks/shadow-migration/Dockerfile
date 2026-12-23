# Throwaway image for the shadow migration test: the software-factory base image plus a Rust toolchain.
# Nothing from the host is mounted.
FROM factory-test:base
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --component clippy --component rustfmt
ENV PATH="/home/tester/.cargo/bin:${PATH}"
RUN mkdir -p /home/tester/work
WORKDIR /home/tester/work
