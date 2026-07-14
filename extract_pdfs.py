import os
import subprocess
import sys

def install(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

try:
    import fitz
except ImportError:
    print("PyMuPDF (fitz) not found. Installing...")
    install("pymupdf")
    import fitz

def extract_text_from_pdf(pdf_path, output_path):
    print(f"Extracting {pdf_path}...")
    try:
        doc = fitz.open(pdf_path)
        text = f"File: {os.path.basename(pdf_path)}\n"
        text += f"Pages: {len(doc)}\n"
        text += "=" * 40 + "\n\n"
        
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            text += f"--- Page {page_num + 1} ---\n"
            text += page.get_text("text") + "\n\n"
        
        with open(output_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"  -> Saved to {output_path}")
    except Exception as e:
        print(f"  -> Error processing {pdf_path}: {e}")

def main():
    base_dir = r"C:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים"
    dirs_to_scan = [
        base_dir,
        os.path.join(base_dir, "מודלים חישובים")
    ]
    output_dir = os.path.join(base_dir, "extracted_pdfs_text")
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    for scan_dir in dirs_to_scan:
        if not os.path.exists(scan_dir):
            continue
        
        for filename in os.listdir(scan_dir):
            if filename.lower().endswith(".pdf"):
                pdf_path = os.path.join(scan_dir, filename)
                
                # Create a safe filename for the text file
                base_name = os.path.splitext(filename)[0]
                prefix = "sub_" if scan_dir != base_dir else "main_"
                # Replace potentially problematic characters for file names
                safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת', 'ם', 'ן', 'ף', 'ץ', 'ך') else '_' for c in base_name)
                
                output_path = os.path.join(output_dir, f"{prefix}{safe_name}.txt")
                
                extract_text_from_pdf(pdf_path, output_path)

if __name__ == "__main__":
    main()
