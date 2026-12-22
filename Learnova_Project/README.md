# Learnova – AI-Powered Smart Study Assistant

A beginner-friendly local web prototype built with Flask, HTML, CSS and JavaScript.

## Features
- Coach: extractive summary and frequent keywords.
- Plan: a simple revision sequence.
- Quiz: keyword-recognition multiple-choice practice.
- Cards: keyword recall cards.

## Requirements
- Python 3.10 or newer
- Internet is only needed to install Flask. Google Fonts are optional styling.

## Run on Windows
1. Open this folder in VS Code.
2. Open Terminal → New Terminal.
3. Run:

```bash
py -m venv .venv
.venv\\Scripts\\activate
py -m pip install -r requirements.txt
py app.py
```

4. Open http://127.0.0.1:5000 in your browser.

If `py` does not work, try `python` instead.

## Important project limitation
This is an educational prototype. It uses simple frequency-based keyword extraction and sentence scoring, not a generative AI model. Quiz questions are keyword-recognition exercises, not deep comprehension questions. Do not describe it as a trained or advanced AI model.
