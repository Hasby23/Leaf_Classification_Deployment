from pathlib import Path
import os
import time
import uuid

from flask import Flask, jsonify, render_template, request, send_from_directory
from PIL import Image, UnidentifiedImageError
from tensorflow.keras.models import load_model
from werkzeug.utils import secure_filename
import numpy as np

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_FOLDER = BASE_DIR / "static" / "uploads"
MODEL_PATH = BASE_DIR / "static" / "models" / "leaves_model.keras"
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

SPECIES_METADATA = {
    "Kemangi": {
        "english_name": "Lemon Basil",
        "scientific_name": "Ocimum × africanum",
        "summary": (
            "Smooth-edged, ovate green leaves with a gentle citrus-clove aroma "
            "widely used fresh in Indonesian cuisine."
        ),
        "traits": [
            "Broad oval blade with smooth or faintly scalloped margins",
            "Prominent central midrib with softly curving side veins",
            "Soft matte-green surface with aromatic essential oils",
        ],
    },
    "Seledri": {
        "english_name": "Celery",
        "scientific_name": "Apium graveolens",
        "summary": (
            "Deeply lobed, sharply toothed compound leaves growing on slender "
            "ribbed stalks with a crisp herbal scent."
        ),
        "traits": [
            "Compound leaflets with deeply notched, serrated edges",
            "Slender branching petioles with distinct ridges",
            "Bright-to-deep green foliage with sharp angular silhouette",
        ],
    },
}

BUILTIN_SAMPLES = [
    {
        "id": "query_kemangi.jpg",
        "name": "Kemangi A",
        "caption": "Fresh lemon basil leaf specimen",
    },
    {
        "id": "query_seledri.jpg",
        "name": "Seledri A",
        "caption": "Fresh celery leaf specimen",
    },
    {
        "id": "query_kemangi2.jpg",
        "name": "Kemangi B",
        "caption": "Second lemon basil leaf angle",
    },
    {
        "id": "query_kemangi3.jpg",
        "name": "Kemangi C",
        "caption": "Third lemon basil leaf angle",
    },
]

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = str(UPLOAD_FOLDER)
app.config["MAX_CONTENT_LENGTH"] = MAX_UPLOAD_BYTES

UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
model = load_model(MODEL_PATH)


def is_allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def classify_image_path(img_path: Path) -> dict:
    with Image.open(img_path) as pil_img:
        width, height = pil_img.size
        resized = pil_img.convert("RGB").resize((32, 32))
        arr = np.asarray(resized, dtype=np.float32) / 255.0

    batch = arr[np.newaxis, :]
    start = time.perf_counter()
    pred = model.predict(batch, verbose=0)
    run_time = round(time.perf_counter() - start, 4)

    raw_score = float(np.clip(pred[0][0], 0.0, 1.0))
    label = "Kemangi" if raw_score <= 0.5 else "Seledri"
    kemangi_prob = round(1.0 - raw_score, 6)
    seledri_prob = round(raw_score, 6)
    confidence = kemangi_prob if label == "Kemangi" else seledri_prob
    species = SPECIES_METADATA[label]

    return {
        "label": label,
        "english_name": species["english_name"],
        "scientific_name": species["scientific_name"],
        "summary": species["summary"],
        "traits": species["traits"],
        "confidence": confidence,
        "raw_score": round(raw_score, 6),
        "probabilities": {
            "Kemangi": kemangi_prob,
            "Seledri": seledri_prob,
        },
        "run_time": run_time,
        "image_dimensions": {"width": width, "height": height},
    }


@app.errorhandler(413)
def handle_file_too_large(_error):
    return (
        jsonify(
            {
                "error": "Image file is too large. Please upload a PNG, JPG, or WebP file under 10 MB."
            }
        ),
        413,
    )


@app.route("/api/health", methods=["GET"])
def api_health():
    return jsonify(
        {
            "status": "ok",
            "model": MODEL_PATH.name,
            "input_size": [32, 32],
            "classes": ["Kemangi", "Seledri"],
            "frontend_built": (FRONTEND_DIST / "index.html").is_file(),
        }
    )


@app.route("/api/samples", methods=["GET"])
def api_samples():
    available = []
    for sample in BUILTIN_SAMPLES:
        sample_path = UPLOAD_FOLDER / sample["id"]
        if sample_path.is_file():
            available.append(
                {
                    "id": sample["id"],
                    "name": sample["name"],
                    "caption": sample["caption"],
                    "url": f"/display/{sample['id']}",
                }
            )
    return jsonify({"samples": available})


@app.route("/api/predict", methods=["POST"])
def api_predict():
    if request.is_json:
        payload = request.get_json(silent=True) or {}
        sample_id = payload.get("sample", "")
        valid_ids = {s["id"] for s in BUILTIN_SAMPLES}
        if sample_id not in valid_ids:
            return jsonify({"error": "Unknown sample specimen requested."}), 400
        sample_path = UPLOAD_FOLDER / sample_id
        if not sample_path.is_file():
            return jsonify({"error": "Sample specimen file not found."}), 404

        result = classify_image_path(sample_path)
        result["filename"] = sample_id
        result["image_url"] = f"/display/{sample_id}"
        result["source"] = "sample"
        return jsonify(result)

    if "image" not in request.files:
        return jsonify({"error": "No image file provided. Choose a leaf photo to classify."}), 400

    image = request.files["image"]
    if not image or not image.filename:
        return jsonify({"error": "No image selected. Please choose a PNG, JPG, or WebP file."}), 400

    if not is_allowed_file(image.filename):
        return (
            jsonify(
                {
                    "error": "Unsupported file format. Please upload a PNG, JPG, JPEG, or WebP image."
                }
            ),
            400,
        )

    safe_name = secure_filename(image.filename)
    unique_name = f"{uuid.uuid4().hex[:8]}-{safe_name}"
    img_path = UPLOAD_FOLDER / unique_name
    image.save(img_path)

    try:
        result = classify_image_path(img_path)
    except (UnidentifiedImageError, OSError):
        img_path.unlink(missing_ok=True)
        return (
            jsonify(
                {
                    "error": "The uploaded file could not be decoded as a valid image."
                }
            ),
            400,
        )

    result["filename"] = unique_name
    result["original_filename"] = image.filename
    result["image_url"] = f"/display/{unique_name}"
    result["source"] = "upload"
    return jsonify(result)


@app.route("/display/<path:filename>", methods=["GET"])
def send_uploaded_image(filename: str):
    return send_from_directory(UPLOAD_FOLDER, filename)


@app.route("/", defaults={"path": ""}, methods=["GET", "POST"])
@app.route("/<path:path>", methods=["GET"])
def serve_frontend(path: str):
    if path.startswith("api/"):
        return jsonify({"error": "API endpoint not found."}), 404

    index_file = FRONTEND_DIST / "index.html"
    if index_file.is_file():
        if path:
            candidate = (FRONTEND_DIST / path).resolve()
            try:
                candidate.relative_to(FRONTEND_DIST.resolve())
                if candidate.is_file():
                    return send_from_directory(FRONTEND_DIST, path)
            except ValueError:
                pass
        return send_from_directory(FRONTEND_DIST, "index.html")

    # Legacy fallback when React bundle has not been built yet
    if request.method == "POST" and "image" in request.files:
        image = request.files["image"]
        if image and image.filename and is_allowed_file(image.filename):
            safe_name = secure_filename(image.filename)
            img_path = UPLOAD_FOLDER / safe_name
            image.save(img_path)
            result = classify_image_path(img_path)
            return render_template(
                "index.html",
                label=result["label"],
                run_time=result["run_time"],
                uploaded_image=safe_name,
            )

    return render_template("index.html")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "2000"))
    debug = os.environ.get("FLASK_DEBUG", "1") == "1"
    app.run(debug=debug, host="0.0.0.0", port=port)