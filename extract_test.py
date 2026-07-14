import sys
import os

with open('python_log.txt', 'w') as f:
    sys.stdout = f
    sys.stderr = f
    print("Starting extraction...")
    try:
        import fitz
    except ImportError:
        print("fitz not found, trying PyPDF2")
        import PyPDF2
        pdf = PyPDF2.PdfReader('מדריך למידה.pdf')
        print(f"Total pages: {len(pdf.pages)}")
        
        # extract 5 pages
        text = ""
        for i in range(min(5, len(pdf.pages))):
            text += pdf.pages[i].extract_text()
            
        with open('chunk_1.txt', 'w', encoding='utf-8') as out:
            out.write(text)
        print("Done with PyPDF2.")
        sys.exit(0)

    # If fitz works:
    try:
        doc = fitz.open('מדריך למידה.pdf')
        print(f"Total pages: {len(doc)}")
        
        text = ""
        for i in range(min(5, len(doc))):
            text += doc[i].get_text()
            
        with open('chunk_1.txt', 'w', encoding='utf-8') as out:
            out.write(text)
        print("Done with fitz.")
    except Exception as e:
        print(f"Error: {e}")
