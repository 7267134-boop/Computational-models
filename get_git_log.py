import subprocess

try:
    result = subprocess.run(["git", "log", "--oneline", "-n", "20"], capture_output=True, text=True, check=True)
    with open("git_log_output.txt", "w", encoding="utf-8") as f:
        f.write(result.stdout)
    print("Log written to git_log_output.txt")
except Exception as e:
    print(f"Error: {e}")
