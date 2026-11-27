FROM python:3.12-slim
WORKDIR /app
RUN mkdir /data && chown 10001:10001 /data
COPY api.py simulator.py ./
ENV PYTHONUNBUFFERED=1
USER 10001:10001
