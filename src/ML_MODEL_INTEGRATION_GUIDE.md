# 🤖 ML Model Integration Guide

## Your Model Specifications
Based on your description, here's what I understand:

- **6 Indian Bovine Breeds**: Deoni, Gir, Hallikar, Hariana, Sahiwal, Sindhi
- **Model Accuracy**: 96.94% validation accuracy
- **Input Requirements**: 224x224 images with ImageNet normalization
- **Platform**: Google Colab trained model

## 🔗 Integration Architecture

```
Mobile App (Frontend) → Flask API → Your ML Model → Response
     ↓                    ↓              ↓
  Image Upload      Image Processing   Breed Prediction
```

## 🐍 Complete Flask API Implementation

Replace your existing `api-integration-template.py` with this:

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import cv2
import base64
from PIL import Image
import io
import tensorflow as tf
from tensorflow import keras
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Your 6 breed classes (update order to match your model)
BREED_CLASSES = [
    'Deoni', 'Gir', 'Hallikar', 'Hariana', 'Sahiwal', 'Sindhi'
]

# Breed information database
BREED_INFO = {
    'Deoni': {
        'animalType': 'cattle',
        'origin': 'Maharashtra, India',
        'avgWeight': '400-500 kg',
        'avgMilkYield': '8-12 liters/day',
        'characteristics': ['Dual purpose', 'Good draught power', 'Heat tolerant'],
        'description': 'Hardy dual-purpose breed from Maharashtra known for good milk yield and draught power.'
    },
    'Gir': {
        'animalType': 'cattle', 
        'origin': 'Gujarat, India',
        'avgWeight': '350-400 kg',
        'avgMilkYield': '10-15 liters/day',
        'characteristics': ['High milk yield', 'Heat resistant', 'Distinctive forehead'],
        'description': 'Indigenous dairy breed from Gujarat, parent breed of Brazilian Gir cattle.'
    },
    'Hallikar': {
        'animalType': 'cattle',
        'origin': 'Karnataka, India', 
        'avgWeight': '350-400 kg',
        'avgMilkYield': '3-5 liters/day',
        'characteristics': ['Excellent draught', 'Strong build', 'Endurance'],
        'description': 'Renowned draught breed from Karnataka, excellent for agricultural work.'
    },
    'Hariana': {
        'animalType': 'cattle',
        'origin': 'Haryana, India',
        'avgWeight': '400-500 kg', 
        'avgMilkYield': '6-10 liters/day',
        'characteristics': ['Dual purpose', 'Good fertility', 'Hardy'],
        'description': 'Dual-purpose breed from Haryana, good for both milk and draught purposes.'
    },
    'Sahiwal': {
        'animalType': 'cattle',
        'origin': 'Punjab, Pakistan/India',
        'avgWeight': '400-500 kg',
        'avgMilkYield': '12-16 liters/day', 
        'characteristics': ['High milk yield', 'Heat tolerant', 'Tick resistant'],
        'description': 'Premium dairy breed known for high milk production in tropical conditions.'
    },
    'Sindhi': {
        'animalType': 'cattle',
        'origin': 'Sindh, Pakistan/India',
        'avgWeight': '350-450 kg',
        'avgMilkYield': '8-12 liters/day',
        'characteristics': ['Good milk yield', 'Heat resistant', 'Hardy'],
        'description': 'Dairy breed adapted to arid conditions, good milk producer.'
    }
}

# Global model variable
model = None

def load_model():
    """Load your trained model - REPLACE THIS FUNCTION"""
    global model
    try:
        # OPTION 1: Load from .h5 file
        # model = keras.models.load_model('path/to/your/model.h5')
        
        # OPTION 2: Load from SavedModel format
        # model = keras.models.load_model('path/to/your/saved_model/')
        
        # OPTION 3: Load weights into model architecture
        # model = create_your_model_architecture()  # Define your model
        # model.load_weights('path/to/your/weights.h5')
        
        # TEMPORARY: Mock model for testing
        logger.warning("Using MOCK model - Replace with your actual model!")
        model = "MOCK_MODEL"  # Replace this entire section
        
        logger.info("Model loaded successfully!")
        return True
    except Exception as e:
        logger.error(f"Failed to load model: {str(e)}")
        return False

def preprocess_image(image_data):
    """Preprocess image according to your model requirements"""
    try:
        # Decode base64 image
        image_bytes = base64.b64decode(image_data.split(',')[1])
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Resize to 224x224 (your model requirement)
        image = image.resize((224, 224), Image.Resampling.LANCZOS)
        
        # Convert to numpy array
        image_array = np.array(image, dtype=np.float32)
        
        # ImageNet normalization (your model requirement)
        mean = np.array([123.675, 116.28, 103.53])
        std = np.array([58.395, 57.12, 57.375])
        image_array = (image_array - mean) / std
        
        # Add batch dimension: (1, 224, 224, 3)
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
    except Exception as e:
        logger.error(f"Image preprocessing failed: {str(e)}")
        return None

def is_valid_animal_image(image_array):
    """Basic validation to check if image contains an animal"""
    try:
        # IMPLEMENT YOUR VALIDATION LOGIC HERE
        # This could use a separate binary classifier or image analysis
        
        # For now, basic checks (you can enhance this)
        if image_array is None:
            return False
        
        # Check image dimensions and content
        if image_array.shape != (1, 224, 224, 3):
            return False
        
        # Add more sophisticated validation if needed
        # e.g., check for minimum contrast, detect if image has animal-like features
        
        return True
    except:
        return False

def predict_breed(image_array):
    """Make prediction using your trained model"""
    global model
    
    try:
        if model == "MOCK_MODEL":
            # MOCK PREDICTION - REPLACE WITH ACTUAL MODEL
            logger.warning("Using mock prediction - replace with actual model!")
            predictions = np.random.dirichlet(np.ones(6)) * 100  # Random probabilities
            predicted_class = np.argmax(predictions)
            confidence = float(predictions[predicted_class])
        else:
            # ACTUAL MODEL PREDICTION - UNCOMMENT AND MODIFY
            # predictions = model.predict(image_array)[0]
            # predicted_class = np.argmax(predictions)
            # confidence = float(predictions[predicted_class] * 100)
            pass
        
        breed = BREED_CLASSES[predicted_class]
        breed_info = BREED_INFO[breed]
        
        return {
            'breed': breed,
            'confidence': round(confidence, 1),
            'animalType': breed_info['animalType'],
            'characteristics': breed_info['characteristics'],
            'origin': breed_info['origin'],
            'avgWeight': breed_info['avgWeight'],
            'avgMilkYield': breed_info['avgMilkYield'],
            'description': breed_info['description']
        }
    except Exception as e:
        logger.error(f"Prediction failed: {str(e)}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'supported_breeds': BREED_CLASSES
    })

@app.route('/predict', methods=['POST'])
def predict():
    """Main prediction endpoint"""
    try:
        data = request.get_json()
        
        if not data or 'image' not in data:
            return jsonify({'error': 'No image data provided'}), 400
        
        # Preprocess image
        image_array = preprocess_image(data['image'])
        if image_array is None:
            return jsonify({'error': 'Failed to process image'}), 400
        
        # Validate if image contains an animal
        if not is_valid_animal_image(image_array):
            return jsonify({
                'error': 'Invalid image',
                'message': 'Please capture a clear image of cattle or buffalo',
                'isValid': False
            }), 400
        
        # Make prediction
        result = predict_breed(image_array)
        if result is None:
            return jsonify({'error': 'Prediction failed'}), 500
        
        # Return successful prediction
        return jsonify({
            'success': True,
            'isValid': True,
            'prediction': result,
            'timestamp': np.datetime64('now').astype(str)
        })
        
    except Exception as e:
        logger.error(f"Prediction endpoint error: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/breeds', methods=['GET'])
def get_breeds():
    """Get all supported breeds information"""
    return jsonify({
        'breeds': BREED_INFO,
        'total_breeds': len(BREED_CLASSES)
    })

if __name__ == '__main__':
    # Load model on startup
    if load_model():
        logger.info("Starting Flask server...")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        logger.error("Failed to load model. Server not started.")
```

## 🔧 How to Connect Your Google Colab Model

### Step 1: Export Your Model from Colab
```python
# In your Google Colab notebook, add this cell:
import tensorflow as tf

# Save your trained model
model.save('bpa_breed_model.h5')  # or
model.save('bpa_breed_model/')    # SavedModel format

# Download the model file(s) from Colab
from google.colab import files
files.download('bpa_breed_model.h5')
```

### Step 2: Update the Flask API
1. Place your downloaded model file in the same directory as the Flask API
2. Update the `load_model()` function:
```python
def load_model():
    global model
    try:
        # Replace with your actual model path
        model = keras.models.load_model('bpa_breed_model.h5')
        logger.info("Model loaded successfully!")
        return True
    except Exception as e:
        logger.error(f"Failed to load model: {str(e)}")
        return False
```

### Step 3: Update Preprocessing (if needed)
If your model uses different preprocessing, update the `preprocess_image()` function:
```python
# Example: If you used different normalization
# Instead of ImageNet normalization:
image_array = image_array / 255.0  # Simple 0-1 normalization
# OR
image_array = (image_array - 127.5) / 127.5  # -1 to 1 normalization
```

## 🚀 Deployment Options

### Option 1: Local Testing
```bash
pip install flask flask-cors tensorflow opencv-python pillow numpy
python api-integration-template.py
```

### Option 2: Google Cloud Run (Recommended)
```dockerfile
FROM python:3.9-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8080

CMD ["python", "api-integration-template.py"]
```

### Option 3: Heroku
Create `Procfile`:
```
web: python api-integration-template.py
```

## 🔌 Connect API to Your App

Update the API URL in your React app:

```javascript
// In your ScanPage.tsx or wherever you make API calls
const API_URL = 'http://localhost:5000';  // Local testing
// const API_URL = 'https://your-api-url.com';  // Production

const predictBreed = async (imageData) => {
  try {
    const response = await fetch(`${API_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ image: imageData })
    });
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};
```

## 📊 Testing Your Integration

### Test with Demo Image
```bash
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"image": "data:image/jpeg;base64,YOUR_BASE64_IMAGE_HERE"}'
```

### Expected Response
```json
{
  "success": true,
  "isValid": true,
  "prediction": {
    "breed": "Gir",
    "confidence": 87.3,
    "animalType": "cattle",
    "characteristics": ["High milk yield", "Heat resistant"],
    "origin": "Gujarat, India",
    "avgWeight": "350-400 kg",
    "avgMilkYield": "10-15 liters/day",
    "description": "Indigenous dairy breed from Gujarat..."
  },
  "timestamp": "2024-03-15T10:30:00"
}
```

## 🔍 Debugging Checklist

- [ ] Model file exists and is accessible
- [ ] Model loads without errors
- [ ] Image preprocessing matches training preprocessing
- [ ] Class order matches training labels
- [ ] API returns expected JSON format
- [ ] CORS is enabled for web app access

## ⚡ Performance Optimizations

1. **Model Loading**: Load model once on startup, not per request
2. **Image Caching**: Cache preprocessed images temporarily
3. **Batch Processing**: Process multiple images if needed
4. **GPU Support**: Use GPU for faster inference if available

## 🛡️ Security Considerations

1. **Input Validation**: Validate image size and format
2. **Rate Limiting**: Limit requests per user/IP
3. **Authentication**: Add API key authentication for production
4. **Error Handling**: Don't expose internal errors to clients

Your app now has a complete ML integration framework ready for your trained model! 🚀