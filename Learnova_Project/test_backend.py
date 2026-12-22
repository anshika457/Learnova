
import requests

url = "http://127.0.0.1:5000/api/analyze"

notes = """
Data structures organize data efficiently. Arrays store elements
in memory. Linked lists contain nodes. Stacks follow LIFO and
queues follow FIFO. Trees contain connected nodes. Graphs
represent relationships. Searching and sorting improve efficiency.
"""

modes = ["coach", "plan", "quiz", "cards"]

for mode in modes:
    response = requests.post(url, json={
        "text": notes,
        "topic": "Data Structures",
        "mode": mode
    })

    print("\nMODE:", mode)
    print("STATUS:", response.status_code)
    print("RESULT:", response.json())
