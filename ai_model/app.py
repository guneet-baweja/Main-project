from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from PIL import Image
import numpy as np

# create app
app = Flask(__name__)
CORS(app)

# 1️⃣ LOAD TRAINED MODEL
model = load_model("food_waste_model.h5")

# class labels (VERY IMPORTANT)
# exact order TensorFlow used during training
# After retraining the dataset has two top-level classes discovered by ImageDataGenerator:
# {'biogas': 0, 'edible': 1}
class_names = [
    'biogas',
    'edible'
]

# 2️⃣ prediction function
def predict_category(image):

    image = image.resize((150,150))
    img_array = np.array(image) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    prediction = model.predict(img_array)
    prediction = np.array(prediction)

    # Case A: binary model that outputs a single probability (shape (1,1))
    if prediction.ndim == 2 and prediction.shape[1] == 1:
        prob = float(prediction[0][0])
        # Interpret the single output as the probability for class index 1 ('edible')
        prob_edible = prob
        prob_biogas = 1.0 - prob_edible

        # choose label by higher probability
        if prob_edible >= prob_biogas:
            label = class_names[1] if len(class_names) > 1 else "edible"
            chosen_prob = prob_edible
        else:
            label = class_names[0] if len(class_names) > 0 else "biogas"
            chosen_prob = prob_biogas

        category = "edible" if label == "edible" else "biogas"

        # return both probabilities to help debugging on the frontend
        return {
            "label": label,
            "probability": float(chosen_prob),
            "category": category,
            "prob_edible": float(prob_edible),
            "prob_biogas": float(prob_biogas)
        }

    # Case B: multi-class model (softmax) returns probabilities per class
    if prediction.ndim == 2:
        predicted_index = int(np.argmax(prediction, axis=1)[0])
        # safe guard if class index out of range
        predicted_label = class_names[predicted_index] if predicted_index < len(class_names) else str(predicted_index)
        predicted_prob = float(prediction[0][predicted_index])

        # explicit mapping (handle new two-class labels)
        if predicted_label == 'edible':
            category = 'edible'
        elif predicted_label == 'biogas':
            category = 'biogas'
        elif predicted_label.startswith("fresh"):
            category = "edible"
        elif predicted_label.startswith("rotten"):
            category = "biogas"
        else:
            category = "biogas"

        # build result and include per-class probs when available (useful for two-class models)
        result = {"label": predicted_label, "probability": predicted_prob, "category": category}
        if prediction.shape[1] == 2:
            result["prob_biogas"] = float(prediction[0][0])
            result["prob_edible"] = float(prediction[0][1])

        return result

    # Fallback: unexpected shape
    # flatten and take argmax
    flat = prediction.ravel()
    if flat.size == 0:
        return {"label": "unknown", "probability": 0.0, "category": "biogas"}
    idx = int(np.argmax(flat))
    prob = float(flat[idx])
    label = class_names[idx] if idx < len(class_names) else str(idx)
    category = "edible" if str(label).startswith("fresh") else "biogas"
    return {"label": label, "probability": prob, "category": category}


# 3️⃣ API
@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]
    image = Image.open(file.stream).convert("RGB")

    result = predict_category(image)

    # return the raw predicted label and probability plus the mapped category
    # return entire result dict (includes debug probs when available)
    return jsonify(result)


# run
if __name__ == "__main__":
    app.run(port=5001, debug=True)