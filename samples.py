"""Code snippets for the live demo. Pass one with: python app.py --sample <name>"""

SAMPLES = {
    # Warm-up: works in both modes, gives a clean first trace.
    "weather": '''import requests

def get_weather(city):
    try:
        response = requests.get(f"https://api.example.com/weather?city={city}")
        return response.json()["temp"]
    except Exception:
        return None
''',

    "async": '''async def fetch_user(session, user_id):
    print(f"Fetching information for user {user_id}")
    response = await session.get(f"/users/{user_id}")
    return await response.json()
''',

    "decorator": '''import time

def timer(func):
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"Took {time.time() - start:.2f}s")
        return result
    return wrapper

@timer
def train_model(epochs):
    total = 0
    for epoch in range(epochs):
        total += epoch
    return total
''',
}
