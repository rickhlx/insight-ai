import pandas as pd
import openai
import numpy as np
import pickle
from transformers import GPT2TokenizerFast
import csv
import time

COMPLETIONS_MODEL = "text-davinci-002"

df = pd.read_csv('insight-data/articles.csv')
df = df.set_index(["title"])


print((df.tokens.sum()/1000)*0.02)