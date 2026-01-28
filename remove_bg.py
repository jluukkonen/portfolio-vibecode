from PIL import Image
import os

def remove_white_background(image_path):
    try:
        img = Image.open(image_path)
        img = img.convert("RGBA")
        datas = img.getdata()

        newData = []
        for item in datas:
            # Change all white (also shades of whites)
            # to transparent
            if item[0] > 240 and item[1] > 240 and item[2] > 240:
                newData.append((255, 255, 255, 0))
            else:
                newData.append(item)

        img.putdata(newData)
        img.save(image_path, "PNG")
        print(f"Processed: {image_path}")
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

base_path = "/Users/joonasluukkonen/Desktop/vibe3/portfolio-vibecode/projects/r-bit/mascot"
images = ["bunny-peek.png", "carrot.png", "bunny-sleep.png"]

for img_name in images:
    remove_white_background(os.path.join(base_path, img_name))
