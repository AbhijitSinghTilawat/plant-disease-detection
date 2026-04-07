from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image
import io

app = FastAPI()

# ✅ CORS (VERY IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Device
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# Transform
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
])

# Load model
model = models.resnet18(weights=None)
num_classes = 15
model.fc = nn.Linear(model.fc.in_features, num_classes)

model.load_state_dict(torch.load("model.pth", map_location=device))
model = model.to(device)
model.eval()

# Classes
classes = [
    'Pepper__bell___Bacterial_spot',
    'Pepper__bell___healthy',
    'Potato___Early_blight',
    'Potato___Late_blight',
    'Potato___healthy',
    'Tomato_Bacterial_spot',
    'Tomato_Early_blight',
    'Tomato_Late_blight',
    'Tomato_Leaf_Mold',
    'Tomato_Septoria_leaf_spot',
    'Tomato_Spider_mites_Two_spotted_spider_mite',
    'Tomato__Target_Spot',
    'Tomato__Tomato_YellowLeaf__Curl_Virus',
    'Tomato__Tomato_mosaic_virus',
    'Tomato_healthy'
]

# Remedies
remedies = {
    'Pepper__bell___Bacterial_spot': [
        "Remove infected leaves",
        "Use copper-based fungicide",
        "Avoid overhead watering"
    ],
    'Pepper__bell___healthy': [
        "No treatment needed",
        "Maintain regular care"
    ],
    'Potato___Early_blight': [
        "Remove affected leaves",
        "Use fungicide spray",
        "Improve air circulation"
    ],
    'Potato___Late_blight': [
        "Remove infected plants immediately",
        "Apply fungicide",
        "Avoid wet conditions"
    ],
}

# Home route
@app.get("/")
def home():
    return {"message": "Plant Disease Detection API running"}

# 🔥 PREDICT API
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        image = transform(image).unsqueeze(0).to(device)

        with torch.no_grad():
            output = model(image)
            probs = torch.nn.functional.softmax(output, dim=1)

            # 🔥 Top 3 predictions
            top3_prob, top3_idx = torch.topk(probs, 3)

        # Main prediction
        predicted_class = classes[top3_idx[0][0].item()]
        confidence = top3_prob[0][0].item()

        # 🔥 Format Top 3
        top3 = []
        for i in range(3):
            cls = classes[top3_idx[0][i].item()]
            prob = top3_prob[0][i].item()

            top3.append({
                "label": cls.replace("_", " ").replace("  ", " "),
                "confidence": round(prob * 100, 2)
            })

        return {
            "prediction": predicted_class.replace("_", " ").replace("  ", " "),
            "confidence": round(confidence * 100, 2),
            "top3": top3,
            "remedies": remedies.get(predicted_class, ["No remedy available"])
        }

    except Exception as e:
        return {"error": str(e)}