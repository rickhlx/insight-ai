import os
from typing import Union

from fastapi import Depends, FastAPI
from pydantic import BaseModel

import ai
import milvus

MILVUS_COLLECTION = os.environ['MILVUS_COLLECTION']
MILVUS_HOST = os.environ['MILVUS_HOST']
MILVUS_PORT = os.environ['MILVUS_PORT']


app = FastAPI()


def connect_db():
    db = milvus.connections.connect(
        alias="default", host=MILVUS_HOST, port=MILVUS_PORT)
    try:
        yield db
    finally:
        milvus.connections.disconnect(alias="default")


class Question(BaseModel):
    question: str
    answer: Union[str, None] = None


@app.post("/question", dependencies=[Depends(connect_db)])
def ask_question(question: Question):
    question_dict = question.dict()
    if question.question == "":
        question_dict.update({"answer": "Do you have a question?"})
    else:
        answer = ai.answer_query_with_context(
            question.question, MILVUS_COLLECTION, True)
        question_dict.update({"answer": answer})
    return question_dict
