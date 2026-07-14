import os
import json

transcript_path = r"C:\Users\72671\.gemini\antigravity-ide\brain\f18cf872-85fd-4179-8c4e-a7b700aad582\.system_generated\logs\transcript.jsonl"
with open(transcript_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

output = []
for line in lines:
    try:
        data = json.loads(line)
        if data.get("type") == "USER_INPUT" and data.get("source") == "USER_EXPLICIT":
            # get the actual prompt text, but if it's audio, look at the text
            content = data.get("content", "")
            if "The user has uploaded 1 audio file(s)" in content or "<USER_REQUEST>" in content:
                # We want to see what was asked
                output.append(f"Step {data.get('step_index')}: {content}")
    except:
        pass

with open("user_history.txt", "w", encoding="utf-8") as f:
    f.write("\n=======================\n".join(output))

print("History extracted to user_history.txt")
