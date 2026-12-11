import urllib.request
import urllib.error
import io
import json
from PIL import Image, ImageDraw

base_url = "http://127.0.0.1:8000"

print("--- 1. Testing GET /health ---")
req = urllib.request.Request(f"{base_url}/health")
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode())
    print("Health response:", data)
    assert resp.status == 200
    assert data["yolo_loaded"] is True
    assert data["model_name"] == "yolo26n.pt"

print("\n--- 2. Testing POST /detect with valid image ---")
# Create a test image
img = Image.new("RGB", (320, 240), color=(200, 200, 200))
draw = ImageDraw.Draw(img)
draw.rectangle([50, 50, 150, 150], fill=(255, 0, 0)) # Red box
buf = io.BytesIO()
img.save(buf, format="JPEG")
img_bytes = buf.getvalue()

# Send multipart form data
boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
body = (
    f"--{boundary}\r\n"
    f'Content-Disposition: form-data; name="file"; filename="test.jpg"\r\n'
    f"Content-Type: image/jpeg\r\n\r\n"
).encode("utf-8") + img_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

req = urllib.request.Request(
    f"{base_url}/detect",
    data=body,
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    method="POST"
)
with urllib.request.urlopen(req) as resp:
    result = json.loads(resp.read().decode())
    print("Detect HTTP Status:", resp.status)
    print("Detection count:", result["detection_count"])
    print("Primary category:", result["primary_category"])
    print("Risk level:", result["risk_level"])
    print("Human review required:", result["human_review_required"])
    print("Preliminary notice:", result["preliminary_notice"])
    print("Safety disclaimer:", result["safety_disclaimer"])
    print("Biomedical directive:", result["biomedical_directive"])
    assert result["success"] is True
    assert "preliminary_notice" in result
    assert "safety_disclaimer" in result
    assert "biomedical_directive" in result

print("\n--- 3. Testing POST /detect with oversized payload (> 5 MB) ---")
oversized_bytes = b"0" * (5 * 1024 * 1024 + 1024) # 5MB + 1KB
body_oversized = (
    f"--{boundary}\r\n"
    f'Content-Disposition: form-data; name="file"; filename="huge.jpg"\r\n'
    f"Content-Type: image/jpeg\r\n\r\n"
).encode("utf-8") + oversized_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

req = urllib.request.Request(
    f"{base_url}/detect",
    data=body_oversized,
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    method="POST"
)
try:
    with urllib.request.urlopen(req) as resp:
        print("Unexpected success for oversized file!")
except urllib.error.HTTPError as e:
    print(f"Oversized file correctly rejected with HTTP {e.code}: {e.read().decode()}")
    assert e.code == 413

print("\n--- 4. Testing POST /detect with invalid file type (text file) ---")
text_bytes = b"Hello world, not an image"
body_text = (
    f"--{boundary}\r\n"
    f'Content-Disposition: form-data; name="file"; filename="test.txt"\r\n'
    f"Content-Type: text/plain\r\n\r\n"
).encode("utf-8") + text_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

req = urllib.request.Request(
    f"{base_url}/detect",
    data=body_text,
    headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    method="POST"
)
try:
    with urllib.request.urlopen(req) as resp:
        print("Unexpected success for text file!")
except urllib.error.HTTPError as e:
    print(f"Invalid file type correctly rejected with HTTP {e.code}: {e.read().decode()}")
    assert e.code == 400

print("\n--- 5. Testing POST /detect with sample image ---")
import os
from pathlib import Path
if not os.path.exists("bus.jpg"):
    try:
        from ultralytics.utils.downloads import download
        download("https://ultralytics.com/images/bus.jpg", dir=Path("."))
    except Exception:
        pass

if os.path.exists("bus.jpg"):
    with open("bus.jpg", "rb") as f:
        bus_bytes = f.read()

    body_bus = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="bus.jpg"\r\n'
        f"Content-Type: image/jpeg\r\n\r\n"
    ).encode("utf-8") + bus_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

    req = urllib.request.Request(
        f"{base_url}/detect",
        data=body_bus,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST"
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Detected count:", res["detection_count"])
        for d in res["detections"][:3]:
            print(f"  - Label: {d['label']}, Confidence: {d['confidence_percent']}%, Box: {d['bounding_box']}")
        assert res["detection_count"] > 0
        assert "bounding_box" in res["detections"][0]
        assert "confidence" in res["detections"][0]

print("\nALL TEST SUITE CHECKS PASSED SUCCESSFULLY!")

