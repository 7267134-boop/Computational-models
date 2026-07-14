import subprocess

def run(cmd):
    try:
        result = subprocess.run(cmd, shell=True, check=True, capture_output=True, text=True)
        print(f"Command: {cmd}\nOutput:\n{result.stdout}")
    except subprocess.CalledProcessError as e:
        print(f"Command: {cmd}\nError:\n{e.stderr}")

run("git status")
run("git log -n 3 --oneline")
