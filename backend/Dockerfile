FROM python:3.11-slim

WORKDIR /app

# Install system dependencies & Node.js for JS/TS AST parsing helper
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    gnupg \
    build-essential \
    libpq-dev \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies (skip optional heavy ML wheels; built-in TF-IDF RAG is active)
COPY requirements.txt .
RUN grep -Ev '^(chromadb|sentence-transformers)' requirements.txt > /tmp/reqs.txt \
    && pip install --no-cache-dir -r /tmp/reqs.txt \
    && rm -f /tmp/reqs.txt

# Install node dependencies for JS parser helper
COPY app/scripts/package.json app/scripts/package.json
RUN cd app/scripts && npm install --production

# Copy application source
COPY . .

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
