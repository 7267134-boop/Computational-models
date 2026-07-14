import os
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
    base_dir = r"c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים"
    output_dir = os.path.join(base_dir, "PDF_Summaries_and_Texts")
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    for root, dirs, files in os.walk(base_dir):
        # Skip the output directory
        if "PDF_Summaries_and_Texts" in root or "extracted_pdfs_text" in root:
            continue
            
        for filename in files:
            if filename.lower().endswith(".pdf"):
                pdf_path = os.path.join(root, filename)
                base_name = os.path.splitext(filename)[0]
                
                # Replace spaces and problematic chars
                safe_name = "".join(c if c.isalnum() or c in (' ', '-', '_', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ', 'ק', 'ר', 'ש', 'ת', 'ם', 'ן', 'ף', 'ץ', 'ך') else '_' for c in base_name)
                
                output_path = os.path.join(output_dir, f"{safe_name}.txt")
                
                if not os.path.exists(output_path):
                    extract_text_from_pdf(pdf_path, output_path)

if __name__ == "__main__":
    main()
