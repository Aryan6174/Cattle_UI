# ML Model Integration Guide

## Current Status
- **Current App**: React/TypeScript web application
- **Your Plan**: Android native app with Kotlin + PyTorch Android
- **ML Model**: Google Colab trained PyTorch model

## Option 1: Convert Web App to Android Native

### Steps to Convert to Android/Kotlin:

1. **Export Your ML Model from Colab**
   ```python
   # In your Google Colab notebook:
   
   # Method 1: Export as TorchScript (Recommended for Android)
   model.eval()
   traced_model = torch.jit.trace(model, example_input)
   traced_model.save("cattle_breed_model.pt")
   
   # Method 2: Export as regular PyTorch model
   torch.save(model.state_dict(), "cattle_breed_weights.pth")
   
   # Download the model file
   from google.colab import files
   files.download("cattle_breed_model.pt")
   ```

2. **Android Project Setup**
   ```kotlin
   // app/build.gradle
   dependencies {
       implementation 'org.pytorch:pytorch_android_lite:1.12.2'
       implementation 'org.pytorch:pytorch_android_torchvision_lite:1.12.2'
       
       // Firebase
       implementation 'com.google.firebase:firebase-auth-ktx:22.1.1'
       implementation 'com.google.firebase:firebase-firestore-ktx:24.7.1'
       
       // Camera
       implementation 'androidx.camera:camera-camera2:1.3.0'
       implementation 'androidx.camera:camera-lifecycle:1.3.0'
       implementation 'androidx.camera:camera-view:1.3.0'
   }
   ```

3. **Load Model in Android**
   ```kotlin
   class BreedClassifier(private val context: Context) {
       private var module: Module? = null
       
       init {
           loadModel()
       }
       
       private fun loadModel() {
           try {
               val modelPath = assetFilePath(context, "cattle_breed_model.pt")
               module = LiteModuleLoader.load(modelPath)
           } catch (e: Exception) {
               Log.e("BreedClassifier", "Error loading model", e)
           }
       }
       
       fun predictBreed(bitmap: Bitmap): BreedResult? {
           return try {
               val inputTensor = TensorImageUtils.bitmapToFloat32Tensor(
                   bitmap,
                   TensorImageUtils.TORCHVISION_NORM_MEAN_RGB,
                   TensorImageUtils.TORCHVISION_NORM_STD_RGB,
                   MemoryFormat.CHANNELS_LAST
               )
               
               val outputTensor = module?.forward(IValue.from(inputTensor))?.toTensor()
               
               // Process output tensor to get breed prediction
               processOutput(outputTensor)
           } catch (e: Exception) {
               Log.e("BreedClassifier", "Prediction error", e)
               null
           }
       }
   }
   ```

## Option 2: Keep Web App + Add ML API

### Create API Endpoint for Your Model:

1. **Deploy Model as API (Recommended)**
   ```python
   # In Google Colab or deploy to cloud
   from flask import Flask, request, jsonify
   import torch
   from PIL import Image
   import base64
   import io
   
   app = Flask(__name__)
   
   # Load your trained model
   model = torch.load('your_model.pth')
   model.eval()
   
   @app.route('/predict', methods=['POST'])
   def predict_breed():
       try:
           # Get image from request
           image_data = request.json['image']
           image_bytes = base64.b64decode(image_data.split(',')[1])
           image = Image.open(io.BytesIO(image_bytes))
           
           # Preprocess image
           processed_image = preprocess_image(image)
           
           # Make prediction
           with torch.no_grad():
               output = model(processed_image)
               
           # Process output
           predictions = process_predictions(output)
           
           return jsonify({
               'success': True,
               'predictions': predictions
           })
           
       except Exception as e:
           return jsonify({
               'success': False,
               'error': str(e)
           })
   
   if __name__ == '__main__':
       app.run(host='0.0.0.0', port=5000)
   ```

2. **Update React App to Call API**
   ```typescript
   // Update processImage function in ScanPage.tsx
   const processImage = async (imageData: string): Promise<BreedMatch[] | null> => {
       setIsProcessing(true);
       
       try {
           const response = await fetch('YOUR_API_ENDPOINT/predict', {
               method: 'POST',
               headers: {
                   'Content-Type': 'application/json',
               },
               body: JSON.stringify({
                   image: imageData
               })
           });
           
           const result = await response.json();
           
           if (!result.success) {
               // Invalid image or error
               onScanAttempt(imageData, false);
               setIsProcessing(false);
               return null;
           }
           
           // Process successful predictions
           const breedMatches = result.predictions.map(pred => ({
               breed: pred.breed_name,
               confidence: Math.round(pred.confidence * 100),
               animalType: pred.animal_type,
               characteristics: pred.characteristics,
               origin: pred.origin,
               avgWeight: pred.avg_weight,
               avgMilkYield: pred.avg_milk_yield,
               description: pred.description
           }));
           
           onScanAttempt(imageData, true, breedMatches[0].breed, breedMatches[0].confidence);
           setIsProcessing(false);
           return breedMatches;
           
       } catch (error) {
           console.error('Prediction error:', error);
           onScanAttempt(imageData, false);
           setIsProcessing(false);
           return null;
       }
   };
   ```

## What I Need from You:

### For Option 1 (Android Native):
1. **Model Files**: Upload your trained model file (.pt or .pth)
2. **Model Details**:
   - Input image size (e.g., 224x224, 512x512)
   - Number of classes/breeds
   - Preprocessing requirements
   - Output format

### For Option 2 (Web App + API):
1. **Share Colab Notebook**: Public link to your Colab notebook
2. **Model Architecture**: What model architecture you used (ResNet, EfficientNet, etc.)
3. **Class Labels**: List of breed names your model predicts
4. **Preprocessing**: How images should be normalized/resized

### Sample Model Integration Code:
```python
# What I need to see in your Colab:

# 1. Model definition
class BreedClassifier(nn.Module):
    def __init__(self, num_classes):
        # Your model architecture
        pass
    
    def forward(self, x):
        # Your forward pass
        pass

# 2. Preprocessing function
def preprocess_image(image):
    # Your preprocessing steps
    transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                           std=[0.229, 0.224, 0.225])
    ])
    return transform(image).unsqueeze(0)

# 3. Class labels
breed_classes = ['Gir', 'Sahiwal', 'Red Sindhi', 'Murrah', ...]

# 4. Prediction function
def predict_breed(model, image):
    with torch.no_grad():
        output = model(image)
        probabilities = F.softmax(output, dim=1)
        confidence, predicted_class = torch.max(probabilities, 1)
    return predicted_class.item(), confidence.item()
```

## Recommendation:
1. **Start with Option 2** (API approach) - faster to implement and test
2. **Share your Colab notebook** so I can help integrate it properly
3. **Later convert to Android native** if needed for offline functionality

Please share:
1. Link to your Google Colab notebook (make it public/shareable)
2. Your trained model's accuracy and validation results
3. Whether you want real-time edge inference or API-based inference