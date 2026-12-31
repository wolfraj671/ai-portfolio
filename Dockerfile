FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 && rm -rf /var/lib/apt/lists/*
WORKDIR /app/web
COPY . .
RUN node compile.mjs && python3 build_release.py ../worker && node service.test.mjs && python3 evaluate.py
ENV BIND=0.0.0.0
USER node
EXPOSE 8181
CMD ["node","local-server.mjs"]
