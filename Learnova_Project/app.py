from flask import Flask, render_template, request, jsonify
import re
from collections import Counter
from pypdf import PdfReader
from io import BytesIO

app = Flask(__name__)

STOPWORDS = set("""
a an the and or but if then than of in on at to for from by with about as is are was were be been
being it its this that these those we you your they them he she his her their our i me my can could
should would will may might must do does did have has had not no so such into over under between
also very more most some any each other which who what when where why how use used using
""".split())

def clean_words(text):
    return re.findall(r"[A-Za-z][A-Za-z'-]{2,}", text.lower())


def keywords(text, limit=8):
    words = [
        w for w in clean_words(text)
        if w not in STOPWORDS
        and len(w) >= 3
        and not w.isdigit()
    ]

    counts = Counter(words)

    # Select the most frequently occurring useful words
    important_words = [
        word for word, count in counts.most_common()
        if count >= 1
    ]

    return important_words[:limit]


def sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if len(s.strip().split()) >= 5]

def summarize(text, count=3):
    parts = sentences(text)
    if not parts:
        return "Add a little more study material (at least a few complete sentences) to generate a summary."
    terms = keywords(text, 20)
    scored = []
    for i, sentence in enumerate(parts):
        ws = clean_words(sentence)
        score = sum(1 for w in ws if w in terms) / max(len(ws), 1)
        scored.append((score, i, sentence))
    chosen = sorted(sorted(scored, reverse=True)[:min(count, len(scored))], key=lambda x: x[1])
    return " ".join(item[2] for item in chosen)

def make_quiz(text):
    keys = keywords(text, 10)
    if len(keys) < 2:
        return []
    qs = []
    for idx, word in enumerate(keys[:5]):
        # Use another extracted keyword as a plausible distractor; label the exercise honestly.
        distractors = [x for x in keys if x != word][:3]
        options = [word] + distractors[:3]
        while len(options) < 4:
            options.append(["concept", "process", "system"][len(options)-1])
        # rotate correct answer position for variety
        shift = idx % 4
        options = options[shift:] + options[:shift]
        qs.append({
            "question": f"Which keyword appears as an important concept in your notes? (Question {idx+1})",
            "options": options,
            "answer": word,
            "explanation": f"'{word}' was one of the frequently occurring keywords in the material you provided."
        })
    return qs

def make_plan(topic, text):
    topic = topic.strip() or "your topic"
    keys = keywords(text, 5)
    focus = ", ".join(keys[:3]) if keys else "the main concepts in your notes"
    return [
        ("Understand", f"Read the notes on {topic} and identify the main ideas."),
        ("Review", f"Revise these key terms: {focus}."),
        ("Practise", "Answer the quiz questions without looking at your notes."),
        ("Recall", "Use the flashcards and explain each concept in your own words.")
    ]

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    topic = (data.get("topic") or "").strip()
    mode = data.get("mode", "coach")
    if len(text.split()) < 20:
        return jsonify({"error": "Please paste at least 20 words of study material so Learnova can analyse it."}), 400

    keys = keywords(text)
    if mode == "coach":
        result = {"summary": summarize(text), "keywords": keys}
    elif mode == "plan":
        result = {"plan": make_plan(topic, text)}
    elif mode == "quiz":
        result = {"quiz": make_quiz(text)}
    elif mode == "cards":
        result = {"cards": [{"term": k.title(), "meaning": f"'{k}' is an important term found in your notes. Review the sentence where it appears and explain it in your own words."} for k in keys[:8]]}
    else:
        return jsonify({"error": "Unknown study mode."}), 400
    return jsonify(result)


@app.route("/api/upload-pdf", methods=["POST"])
def upload_pdf():
    if "file" not in request.files:
        return jsonify({"error": "Please upload a PDF file."}), 400

    file = request.files["file"]

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are allowed."}), 400

    try:
        reader = PdfReader(BytesIO(file.read()))

        if reader.is_encrypted:
            return jsonify({"error": "Password-protected PDFs are not supported."}), 400

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        ).strip()

        if len(extracted_text.split()) < 20:
            return jsonify({
                "error": "Not enough readable text found in this PDF."
            }), 400

        return jsonify({
            "message": "PDF uploaded successfully!",
            "text": extracted_text
        })

    except Exception:
        return jsonify({"error": "Could not read this PDF."}), 400


if __name__ == "__main__":
     app.run(debug=True)

