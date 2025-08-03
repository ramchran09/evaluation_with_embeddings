# ppt_extract.py
import sys
import io
import json
from pptx import Presentation

def extract_text_from_pptx(stream):
    prs = Presentation(stream)
    slides = []
    for idx, slide in enumerate(prs.slides):
        text = ''
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                text += shape.text + ' '
        slides.append({ "id": f"slide_{idx+1}", "text": text.strip() })
    return slides

if __name__ == "__main__":
    buffer = sys.stdin.buffer.read()
    stream = io.BytesIO(buffer)
    slides = extract_text_from_pptx(stream)
    print(json.dumps(slides))
