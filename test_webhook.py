import requests
import json

def test_omi_webhook():
    url = "http://localhost:8000/webhook/omi"
    payload = {
        "transcript": "Doctor: You need knee surgery next Tuesday at 10 AM. It's elective. You also need an MRI tomorrow for your shoulder."
    }
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("Response JSON:")
            print(json.dumps(response.json(), indent=2))
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    print("Ensure the server is running with: uvicorn backend.main:app --reload")
    test_omi_webhook()
