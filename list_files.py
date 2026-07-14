import os
dir_path = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\סיכום"
files = os.listdir(dir_path)
with open(os.path.join(dir_path, "files_list.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(files))
