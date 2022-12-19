FROM python:3.8

WORKDIR /app

COPY ./requirements.txt requirements.txt

RUN pip3 --no-cache-dir install -r requirements.txt

COPY ./app /app

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]