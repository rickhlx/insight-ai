import requests
from bs4 import BeautifulSoup
import pandas as pd

import re
from typing import Set
from transformers import GPT2TokenizerFast

import numpy as np
from nltk.tokenize import sent_tokenize

tokenizer = GPT2TokenizerFast.from_pretrained("gpt2")

def get_insight_page(url):
    """
    Get the Insight page for a given url
    """
    insight_page = ()
    page = requests.get(url)

    soup = BeautifulSoup(page.content, "html.parser")

    results = soup.find(id="article")

    job_element = results.find_all("div", class_="scalableui")[0]
    
    try:
        title = job_element.find("h1").text
        paragraphs = job_element.find_all("p", class_="sb")
        paragraphs = [p.text.strip() for p in paragraphs]
    except:
        print("error")

    return (title, paragraphs)
    

def count_tokens(text: str) -> int:
    """count the number of tokens in a string"""
    return len(tokenizer.encode(text))

def reduce_long(
    long_text: str, long_text_tokens: bool = False, max_len: int = 590
) -> str:
    """
    Reduce a long text to a maximum of `max_len` tokens by potentially cutting at a sentence end
    """
    if not long_text_tokens:
        long_text_tokens = count_tokens(long_text)
    if long_text_tokens > max_len:
        sentences = sent_tokenize(long_text.replace("\n", " "))
        ntokens = 0
        for i, sentence in enumerate(sentences):
            ntokens += 1 + count_tokens(sentence)
            if ntokens > max_len:
                return ". ".join(sentences[:i][:-1]) + "."

    return long_text

def extract_sections(
    contents,
    title,
    max_len: int = 1500,
) -> str:
    """
    Extract the sections of a Wikipedia page, discarding the references and other low information sections
    """
    if len(contents) == 0:
        return []

    cont = contents.pop(0).strip()
    outputs = [(title, cont, count_tokens(cont)+4)]

    ncontents = []
    for content in contents:
        ncontents.append(content)

    # count the tokens of each section
    ncontent_ntokens = [
        count_tokens(c)
        + 3
        - (1 if len(c) == 0 else 0)
        for c in ncontents
    ]

    # Create a tuple of (title, content, number of tokens)
    outputs += [(title, c, t) if t<max_len 
                else (title, reduce_long(c, max_len), count_tokens(reduce_long(c,max_len))) 
                    for c, t in zip(ncontents, ncontent_ntokens)]
    
    return outputs

# res = []
# for page in range(1200000005, 1200004774):
#     print(page)
#     article = get_insight_page("https://wol.jw.org/en/wol/d/r1/lp-e/" + str(page))
#     res += extract_sections(article[1], article[0])
# df = pd.DataFrame(res, columns=["title", "content", "tokens"])
# df = df[df.tokens>40]
# df = df.drop_duplicates(['content'])
# df = df.reset_index().drop('index',axis=1) # reset index
# df.head()

# df.to_csv('insight-data/articles.csv', index=False)