from flask import Flask, render_template, jsonify
import os

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/hello")
def hello():
    return jsonify({"message": "Hello from Flask!"})

@app.route("/api/images")
def get_images():
    images_dir = os.path.join(os.path.dirname(__file__), 'static', 'images')
    images = []
    
    if os.path.exists(images_dir):
        for filename in os.listdir(images_dir):
            if filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp')):
                images.append(f'/static/images/{filename}')
    
    return jsonify({"images": images})

if __name__ == "__main__":
    app.run(debug=True)
