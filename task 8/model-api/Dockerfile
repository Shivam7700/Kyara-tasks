
FROM python:3.11-slim

ARG MODEL_VERSION=v1
ENV MODEL_VERSION=${MODEL_VERSION}

WORKDIR /app
COPY requirements.txt /app/requirements.txt
RUN pip install --upgrade pip && pip install -r /app/requirements.txt

COPY ./app /app

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
