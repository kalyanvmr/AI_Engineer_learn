"""Refresh the optional reading shelf from upstream GitHub documentation."""
from concurrent.futures import ThreadPoolExecutor
import json, subprocess
from pathlib import Path

items = """1|microsoft/AI-For-Beginners|AI for Beginners|Compare symbolic reasoning, learning from examples and neural methods.
1|microsoft/ML-For-Beginners|ML for Beginners|See worked classification and regression projects with real datasets.
2|python/cpython|Python tutorial|Browse Doc/tutorial to extend your Python vocabulary with examples.
2|numpy/numpy|NumPy|Explore arrays, shapes and operations that replace nested loops.
3|mml-book/mml-book.github.io|Mathematics for Machine Learning|Go deeper into linear algebra, probability and derivatives with the authors’ exercises.
3|d2l-ai/d2l-en|Dive into Deep Learning|Connect calculus to automatic differentiation and optimization.
4|pandas-dev/pandas|pandas|Compare tabular joins, aggregation and missing-value policies.
4|duckdb/duckdb|DuckDB|Explore analytical SQL directly on local data files.
5|scikit-learn/scikit-learn|scikit-learn|See the model selection examples and pipeline conventions.
5|INRIA/scikit-learn-mooc|The scikit-learn MOOC|Explore cross-validation, baselines and preprocessing in complete notebooks.
6|pytorch/tutorials|PyTorch Tutorials|Follow the basics sequence from tensors to saving a trained network.
6|karpathy/micrograd|micrograd|Trace a small reverse-mode differentiation engine line by line.
7|pytorch/vision|Torchvision|Compare pretrained image models and their required preprocessing.
7|huggingface/audio-transformers-course|Audio Course|Trace audio features through speech recognition and classification.
8|huggingface/course|Hugging Face LLM Course|Explore tokenizers, transformers and training in the English chapters.
8|huggingface/transformers|Transformers|Browse model cards and inference interfaces for different modalities.
9|huggingface/peft|PEFT|Compare parameter-efficient adaptation methods and examples.
9|huggingface/diffusers|Diffusers|Trace generative pipelines and the role of noise schedulers.
9|openai/openai-cookbook|OpenAI Cookbook|Study examples of schema-constrained generation and evaluations. Some examples use paid APIs.
10|huggingface/agents-course|Agents Course|Examine tools, control flow and agent evaluation.
10|huggingface/sentence-transformers|Sentence Transformers|Compare dense retrieval, semantic search and cross-encoder reranking.
10|modelcontextprotocol/modelcontextprotocol|Model Context Protocol|Consult the official schemas for clients, servers and tool discovery.
11|fastapi/fastapi|FastAPI|Inspect typed HTTP requests and interactive API documentation.
11|mlflow/mlflow|MLflow|Explore experiment tracking, model versions and tracing.
11|vllm-project/vllm|vLLM|Study high-throughput serving, batching and memory management.
12|fairlearn/fairlearn|Fairlearn|Compare group metrics, disparities and their limitations.
12|NVIDIA-NeMo/Guardrails|NeMo Guardrails|Study how application policies guide conversational systems.
12|GokuMohandas/Made-With-ML|Made With ML|Review the lifecycle of a project from design to production.""".splitlines()

def api(path,raw=False):
    cmd=['gh','api',path]
    if raw: cmd+=['-H','Accept: application/vnd.github.raw+json']
    data=subprocess.check_output(cmd)
    return data.decode(errors='replace') if raw else json.loads(data)

def read(row):
    n,repo,title,why=row.split('|')
    details=api('repos/'+repo)
    current=details['full_name']
    commit=api('repos/'+current+'/commits/'+details['default_branch'])
    intro=api('repos/'+current+'/readme?ref='+commit['sha'],True)
    sample=' '.join(x for x in intro.splitlines() if len(x)>40 and x[0].isalpha())[:120]
    print(current,commit['sha'][:7],sample,flush=True)
    return dict(chapter=int(n),title=title,repo=current,why=why,revision=commit['sha'],updated=commit['commit']['committer']['date'][:10])

with ThreadPoolExecutor(4) as pool:
    resources=list(pool.map(read,items))
Path('src/course/sources.json').write_text(json.dumps(resources,ensure_ascii=False,indent=2)+'\n')
