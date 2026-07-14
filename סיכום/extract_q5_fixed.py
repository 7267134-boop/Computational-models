import PyPDF2
pdf = PyPDF2.PdfReader(r'c:\Users\72671\Desktop\קורסי עבר\מודלים חישוביים\מדריך למידה.pdf')
lines = []
for i in range(134, 149):
    lines.extend(pdf.pages[i].extract_text().split('\n'))
for i in range(len(lines)-1):
    if 'שאלה:' in lines[i]:
        print(f'Question: {lines[i]} \nAnswer: {lines[i+1]}\n{"-"*20}')
