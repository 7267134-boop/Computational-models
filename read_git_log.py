import os

# Check if we can read .git/logs/HEAD to see previous commits
head_log = ""
try:
    with open(r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\.git\logs\HEAD', 'r') as f:
        head_log = f.read()
except Exception as e:
    head_log = str(e)

with open(r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\read_log.txt', 'w') as f:
    f.write(head_log)
