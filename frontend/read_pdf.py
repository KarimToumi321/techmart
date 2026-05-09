import sys
import os

try:
    import pypdf
except ImportError:
    os.system('pip install pypdf')
    import pypdf

reader = pypdf.PdfReader('E:\\angular\\webapp\\frontend\\ÉNONCÉ DU PROJET_GLID.pdf')
text = ""
for page in reader.pages:
    text += page.extract_text() + "\n"

with open('E:\\angular\\webapp\\frontend\\pdf_extracted.txt', 'w', encoding='utf-8') as f:
    f.write(text)
print("Extracted to pdf_extracted.txt")
