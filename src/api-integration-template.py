"""
🚀 ML Model API Template for Cattle Breed Recognition
Ready to deploy in Google Colab or any Python environment

Your model specs:
- Input: 224x224 RGB images
- 6 classes: ['Deoni', 'Gir', 'Hallikar', 'Hariana', 'Sahiwal', 'Sindhi']
- 96.94% validation accuracy
- Preprocessing: ImageNet normalization
"""

# Install required packages in Colab:
# !pip install flask flask-cors pillow torch torchvision pyngrok

from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import torch.nn as nn
from torchvision import transforms
from PIL import Image
import base64
import io
import json
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Your exact 6 breed classes
CLASSES = ['Deoni', 'Gir', 'Hallikar', 'Hariana', 'Sahiwal', 'Sindhi']

# Breed information database (matching your React app)
BREED_INFO = {
    'Deoni': {
        'characteristics': ['Grey-white coat', 'Black points on head/legs', 'Medium to large size', 'Good draught capability'],
        'origin': 'Maharashtra, Karnataka, India',
        'avg_weight': '400-500 kg',
        'avg_milk_yield': '6-8 L/day',
        'description': 'Dual-purpose breed known for excellent draught power and moderate milk production. Distinguished by grey-white coat with black markings.'
    },
    'Gir': {
        'characteristics': ['Distinctive dished forehead', 'Long pendulous ears', 'White/red coat', 'Heat tolerant'],
        'origin': 'Gujarat, India',
        'avg_weight': '350-400 kg',
        'avg_milk_yield': '8-12 L/day',
        'description': 'One of the most important indigenous cattle breeds of India, known for high milk yield and heat tolerance. Features a distinctive dished forehead.'
    },
    'Hallikar': {
        'characteristics': ['Grey coat', 'Long straight horns', 'Compact body', 'Strong draught animal'],
        'origin': 'Karnataka, India',
        'avg_weight': '350-450 kg',
        'avg_milk_yield': '3-5 L/day',
        'description': 'Excellent draught breed from Karnataka, known for strength and endurance. Primarily used for agricultural work with moderate milk production.'
    },
    'Hariana': {
        'characteristics': ['White to light grey coat', 'Medium size', 'Strong build', 'Good milk producer'],
        'origin': 'Haryana, India',
        'avg_weight': '300-400 kg',
        'avg_milk_yield': '6-10 L/day',
        'description': 'Hardy breed from Haryana known for good milk production and adaptability. Light colored coat with strong build.'
    },
    'Sahiwal': {
        'characteristics': ['Reddish dun color', 'Loose skin', 'Medium size', 'Heat tolerant'],
        'origin': 'Punjab, Pakistan',
        'avg_weight': '300-400 kg',
        'avg_milk_yield': '8-12 L/day',
        'description': 'Heat tolerant breed with excellent milk production capacity. Reddish brown coat with loose, pendulous skin.'
    },
    'Sindhi': {
        'characteristics': ['Deep red color', 'Compact body', 'Heat resistant', 'Good milk producer'],
        'origin': 'Sindh, Pakistan',
        'avg_weight': '300-350 kg',
        'avg_milk_yield': '6-10 L/day',
        'description': 'Hardy breed with excellent heat tolerance and good milk production. Deep red colored coat with compact build.'
    }
}

# Load your trained model
# TODO: Replace with your actual model loading code
def load_model():
    """
    Replace this function with your actual model loading code
    Example:
    
    model = YourModelClass(num_classes=6)
    model.load_state_dict(torch.load('your_model_weights.pth', map_location='cpu'))
    model.eval()
    return model
    """
    # Placeholder for demo - replace with your real model
    class MockModel(nn.Module):
        def forward(self, x):
            # Mock predictions for testing
            return torch.randn(x.size(0), 6)
    
    return MockModel()

# Initialize model globally
try:
    model = load_model()
    logger.info("Model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load model: {e}")
    model = None

# Exact preprocessing as per your training (ImageNet standards)
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                        std=[0.229, 0.224, 0.225])
])

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'classes': CLASSES,
        'version': '1.0.0'
    })

@app.route('/predict', methods=['POST'])
def predict_breed():
    """
    Main prediction endpoint
    
    Expected input:
    {
        "image": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
    }
    
    Response format:
    {
        "success": true,
        "predictions": [
            {
                "breed_name": "Gir",
                "confidence": 0.87,
                "animal_type": "cattle",
                "characteristics": [...],
                "origin": "Gujarat, India",
                "avg_weight": "350-400 kg",
                "avg_milk_yield": "8-12 L/day",
                "description": "..."
            }
        ]
    }
    """
    try:
        if model is None:
            return jsonify({
                'success': False,
                'error': 'Model not loaded'
            }), 500
        
        # Get and validate request data
        data = request.json
        if not data or 'image' not in data:
            return jsonify({
                'success': False,
                'error': 'No image data provided'
            }), 400
            
        image_data = data['image']
        logger.info("Received image for prediction")
        
        # Decode base64 image
        try:
            if ',' in image_data:
                image_data = image_data.split(',')[1]
            image_bytes = base64.b64decode(image_data)
            image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
            logger.info(f"Image decoded successfully: {image.size}")
        except Exception as e:
            return jsonify({
                'success': False,
                'error': f'Invalid image format: {str(e)}'
            }), 400
        
        # Preprocess image (exactly as in training)
        try:
            input_tensor = transform(image).unsqueeze(0)
            logger.info(f"Image preprocessed: {input_tensor.shape}")
        except Exception as e:
            return jsonify({
                'success': False,
                'error': f'Image preprocessing failed: {str(e)}'
            }), 400
        
        # Run inference
        try:
            with torch.no_grad():
                outputs = model(input_tensor)
                probabilities = torch.nn.functional.softmax(outputs, dim=1)
                
            logger.info(f"Model inference completed: {probabilities.shape}")
        except Exception as e:
            return jsonify({
                'success': False,
                'error': f'Model inference failed: {str(e)}'
            }), 500
        
        # Get top prediction
        confidence, predicted_idx = torch.max(probabilities, 1)
        top_confidence = confidence.item()
        
        # Check if prediction is confident enough (animal detection)
        # Adjust this threshold based on your model's performance
        CONFIDENCE_THRESHOLD = 0.4  # 40% minimum confidence
        
        if top_confidence < CONFIDENCE_THRESHOLD:
            logger.info(f"Low confidence prediction: {top_confidence:.3f}")
            return jsonify({
                'success': False,
                'error': 'Invalid image - no cattle detected or image unclear'
            })
        
        # Get top 2 predictions for better UX
        top_values, top_indices = torch.topk(probabilities, min(2, len(CLASSES)))
        predictions = []
        
        for i in range(len(top_values[0])):
            idx = top_indices[0][i].item()
            conf = top_values[0][i].item()
            breed_name = CLASSES[idx]
            
            # Only include predictions with reasonable confidence
            if conf > 0.1:  # 10% minimum for secondary predictions
                breed_info = BREED_INFO[breed_name]
                predictions.append({
                    'breed_name': breed_name,
                    'confidence': conf,
                    'animal_type': 'cattle',
                    'characteristics': breed_info['characteristics'],
                    'origin': breed_info['origin'],
                    'avg_weight': breed_info['avg_weight'],
                    'avg_milk_yield': breed_info['avg_milk_yield'],
                    'description': breed_info['description']
                })
        
        logger.info(f"Prediction successful: {predictions[0]['breed_name']} ({predictions[0]['confidence']:.3f})")
        
        return jsonify({
            'success': True,
            'predictions': predictions
        })
        
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Internal server error: {str(e)}'
        }), 500

@app.route('/breeds', methods=['GET'])
def get_breeds():
    """Get information about all supported breeds"""
    return jsonify({
        'success': True,
        'breeds': BREED_INFO,
        'total_breeds': len(CLASSES)
    })

if __name__ == '__main__':
    print("🚀 Starting Cattle Breed Recognition API")
    print(f"📊 Model supports {len(CLASSES)} breeds: {', '.join(CLASSES)}")
    print("🔍 Endpoints:")
    print("  - GET  /health   - Health check")
    print("  - POST /predict  - Breed prediction")
    print("  - GET  /breeds   - Breed information")
    print()
    
    # For Google Colab deployment
    try:
        from pyngrok import ngrok
        # Kill existing tunnels
        ngrok.kill()
        # Start new tunnel
        public_url = ngrok.connect(5000)
        print(f"🌐 Public URL (for React app): {public_url}")
        print(f"📱 Update your React app with this URL")
        print()
    except ImportError:
        print("💡 Install pyngrok for public URL: !pip install pyngrok")
        print("🏠 Local URL: http://localhost:5000")
        print()
    
    app.run(host='0.0.0.0', port=5000, debug=True)

"""
🔧 DEPLOYMENT INSTRUCTIONS:

1. In Google Colab:
   - Upload your trained model file (.pth)
   - Replace the load_model() function with your actual model loading
   - Run this script
   - Copy the ngrok public URL

2. Update React App:
   - In ScanPage.tsx, replace processImage function
   - Use your ngrok URL as the API endpoint

3. Test:
   - Visit /health endpoint to verify API is running
   - Test /predict with cattle images
   - Check /breeds for breed information

4. Production Deployment:
   - Deploy to Google Cloud Run, AWS Lambda, or similar
   - Use proper model storage (Google Cloud Storage, S3, etc.)
   - Add authentication and rate limiting
   - Set up monitoring and logging
"""