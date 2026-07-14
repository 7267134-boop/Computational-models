import os
import base64

# Define paths relative to the current script (assuming the script is in "מודלים חישוביים")
base_dir = os.path.dirname(os.path.abspath(__file__))
sikoom_dir = os.path.join(base_dir, "סיכום")
html_path = os.path.join(sikoom_dir, "index.html")
image_path = os.path.join(sikoom_dir, "Gemini_Generated_Image_oc1ykkoc1ykkoc1y.png")

def embed_image():
    if not os.path.exists(html_path):
        print(f"Error: Could not find HTML file at {html_path}")
        return

    if not os.path.exists(image_path):
        print(f"Error: Could not find image file at {image_path}")
        return

    print("Reading image and encoding to base64...")
    with open(image_path, "rb") as img_file:
        img_data = img_file.read()
        b64_string = base64.b64encode(img_data).decode('utf-8')
        data_uri = f"data:image/png;base64,{b64_string}"

    print("Reading HTML file...")
    with open(html_path, "r", encoding="utf-8") as html_file:
        html_content = html_file.read()

    # Replace the relative URL with the base64 data URI
    old_url = "url('Gemini_Generated_Image_oc1ykkoc1ykkoc1y.png')"
    new_url = f"url('{data_uri}')"
    
    if old_url in html_content:
        print("Embedding base64 image into HTML...")
        html_content = html_content.replace(old_url, new_url)
        
        # Save the updated HTML
        with open(html_path, "w", encoding="utf-8") as html_file:
            html_file.write(html_content)
        print("Successfully updated index.html with base64 image.")
        
        # Delete the image file
        print("Deleting the original image file...")
        try:
            os.remove(image_path)
            print("Image file deleted successfully.")
        except Exception as e:
            print(f"Could not delete image file: {e}")
    else:
        print("Could not find the target URL in the HTML file. It might have already been replaced.")

if __name__ == "__main__":
    embed_image()
