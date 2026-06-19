import cv2
import numpy as np
import joblib
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision
from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
from translations import (
    english_dict, hindi_dict, bengali_dict, malayalam_dict,
    marathi_dict, punjabi_dict, tamil_dict, telugu_dict,
    kannada_dict, gujarati_dict, urdu_dict
)
from gtts import gTTS
import os
from io import BytesIO

# ── Flask setup ──────────────────────────────────────────────────────────────
app = Flask(__name__)
CORS(app)

# ── Load model and label encoder ─────────────────────────────────────────────
model_dict = joblib.load('model.pkl')
model = model_dict['model']
with open('label_encoder.pkl', 'rb') as f:
    label_encoder = joblib.load(f)

# ── MediaPipe HandLandmarker (Tasks API – mediapipe 0.10+) ───────────────────
_MODEL_PATH = os.path.join(os.path.dirname(__file__), 'hand_landmarker.task')

_base_options = mp_python.BaseOptions(model_asset_path=_MODEL_PATH)
_hand_options = mp_vision.HandLandmarkerOptions(
    base_options=_base_options,
    running_mode=mp_vision.RunningMode.IMAGE,   # IMAGE mode for per-frame requests
    num_hands=2,
    min_hand_detection_confidence=0.7,
    min_hand_presence_confidence=0.7,
    min_tracking_confidence=0.5,
)
hand_landmarker = mp_vision.HandLandmarker.create_from_options(_hand_options)

# ── Language dictionary map ───────────────────────────────────────────────────
LANGUAGE_DICT = {
    'en': english_dict,
    'hi': hindi_dict,
    'bn': bengali_dict,
    'ml': malayalam_dict,
    'mr': marathi_dict,
    'pa': punjabi_dict,
    'ta': tamil_dict,
    'te': telugu_dict,
    'kn': kannada_dict,
    'gu': gujarati_dict,
    'ur': urdu_dict,
}


def _extract_features(hand_landmarks_list):
    """
    Given a list of hand landmark results (up to 2 hands),
    return a flat 84-feature vector [42 per hand, zero-padded].
    """
    data_aux = [0.0] * 84
    for hand_idx, landmarks in enumerate(hand_landmarks_list[:2]):
        x_ = [lm.x for lm in landmarks]
        y_ = [lm.y for lm in landmarks]
        min_x, max_x = min(x_), max(x_)
        min_y, max_y = min(y_), max(y_)
        # Avoid division by zero for flat hands
        x_range = max_x - min_x if max_x != min_x else 1e-6
        y_range = max_y - min_y if max_y != min_y else 1e-6
        normalized = []
        for x, y in zip(x_, y_):
            normalized.append((x - min_x) / x_range)
            normalized.append((y - min_y) / y_range)
        data_aux[hand_idx * 42:(hand_idx + 1) * 42] = normalized
    return data_aux


def _draw_landmarks(frame, detection_result):
    """Draw hand connections on frame using cv2 (no mp.solutions.drawing_utils)."""
    # HAND_CONNECTIONS from MediaPipe spec (21 landmark indices)
    CONNECTIONS = [
        (0,1),(1,2),(2,3),(3,4),          # thumb
        (0,5),(5,6),(6,7),(7,8),           # index
        (5,9),(9,10),(10,11),(11,12),      # middle
        (9,13),(13,14),(14,15),(15,16),    # ring
        (13,17),(0,17),(17,18),(18,19),(19,20),  # pinky + palm
    ]
    h, w = frame.shape[:2]
    for hand_landmarks in detection_result.hand_landmarks:
        pts = [(int(lm.x * w), int(lm.y * h)) for lm in hand_landmarks]
        for start, end in CONNECTIONS:
            cv2.line(frame, pts[start], pts[end], (0, 220, 100), 2)
        for pt in pts:
            cv2.circle(frame, pt, 4, (255, 255, 255), -1)
    return frame


def process_frame(frame, selected_dict):
    """Detect hands, classify gesture, return (predicted_text, annotated_frame)."""
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb)

    detection_result = hand_landmarker.detect(mp_image)

    if not detection_result.hand_landmarks:
        return None, frame

    features = _extract_features(detection_result.hand_landmarks)
    prediction = model.predict([np.asarray(features)])
    predicted_label = label_encoder.inverse_transform(prediction)[0]
    print(f"Predicted Label: {predicted_label}")

    predicted_text = selected_dict.get(predicted_label, predicted_label)
    print(f"Predicted Text:  {predicted_text}")

    frame = _draw_landmarks(frame, detection_result)
    return predicted_text, frame


# ── Routes ────────────────────────────────────────────────────────────────────
@app.route('/')
def index():
    return render_template('index.html')


@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400

        lang = request.args.get('lang', 'en')
        selected_dict = LANGUAGE_DICT.get(lang, english_dict)

        file_bytes = request.files['image'].read()
        np_img = np.frombuffer(file_bytes, np.uint8)
        frame = cv2.imdecode(np_img, cv2.IMREAD_COLOR)

        if frame is None:
            return jsonify({'error': 'Could not decode image'}), 400

        prediction, processed_frame = process_frame(frame, selected_dict)

        if prediction is None:
            return jsonify({'error': 'No hand detected'}), 400

        _, buffer = cv2.imencode('.jpg', processed_frame)
        return jsonify({
            'prediction': prediction,
            'image': buffer.tobytes().hex()
        })

    except Exception as e:
        print(f"Error in /predict: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/tts', methods=['POST'])
def text_to_speech():
    text = request.json.get('text')
    lang = request.json.get('lang', 'en')

    if not text:
        return jsonify({'error': 'No text provided'}), 400

    try:
        tts = gTTS(text=text, lang=lang)
        audio_file = BytesIO()
        tts.write_to_fp(audio_file)
        audio_file.seek(0)
        return send_file(audio_file, mimetype='audio/mp3',
                         as_attachment=True, download_name='speech.mp3')
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("✅ Flask ISL backend starting on http://0.0.0.0:5001")
    app.run(host='0.0.0.0', port=5001, debug=False)
