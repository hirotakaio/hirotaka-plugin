from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import math

OUT = Path("themes/ios-inspired-emojis/assets/emojis")
OUT.mkdir(parents=True, exist_ok=True)
SIZE = 128

def gradient_disc():
    im = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    # Soft shadow
    shadow = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((9, 12, 120, 123), fill=(30, 25, 10, 75))
    shadow = shadow.filter(ImageFilter.GaussianBlur(5))
    im.alpha_composite(shadow)
    px = im.load()
    cx, cy, radius = 64, 60, 52
    for y in range(8, 114):
        for x in range(12, 116):
            d = math.sqrt((x-cx)**2 + (y-cy)**2)
            if d <= radius:
                t = max(0, min(1, d/radius))
                shine = max(0, 1-math.sqrt((x-43)**2+(y-32)**2)/72)
                px[x,y] = (int(255-24*t+shine*8), int(218-54*t+shine*12), int(75-25*t), 255)
    draw = ImageDraw.Draw(im)
    draw.ellipse((13, 8, 115, 111), outline=(255, 245, 175, 210), width=2)
    draw.ellipse((22, 14, 91, 38), fill=(255, 255, 230, 45))
    return im

def save(name, draw_fn):
    im = gradient_disc()
    d = ImageDraw.Draw(im)
    draw_fn(d, im)
    im.save(OUT / f"emoji-{name}.png", optimize=True)

def eyes(d, left=(42,49), right=(84,49), color=(75,45,25,255)):
    d.ellipse((left[0]-5,left[1]-8,left[0]+5,left[1]+8), fill=color)
    d.ellipse((right[0]-5,right[1]-8,right[0]+5,right[1]+8), fill=color)

def mouth(d, box=(42,72,86,94), fill=(90,35,30,255)):
    d.ellipse(box, fill=fill)
    d.rounded_rectangle((box[0]+5,box[1]+1,box[2]-5,box[1]+8), radius=4, fill=(255,255,245,255))

def face(name, mode):
    def paint(d, im):
        if mode == "heart":
            for x in (42,84):
                d.polygon([(x,52),(x-13,40),(x-15,30),(x-7,26),(x,34),(x+7,26),(x+15,30),(x+13,40)], fill=(225,35,65,255))
            mouth(d)
        elif mode == "thinking":
            eyes(d)
            d.arc((38,72,87,102), 190, 330, fill=(85,45,25,255), width=5)
            d.ellipse((75,75,92,92), fill=(245,175,70,255))
            d.line((83,83,93,92), fill=(85,45,25,255), width=4)
        elif mode == "cry":
            eyes(d, color=(65,45,35,255))
            for x in (38,88):
                d.rounded_rectangle((x-5,57,x+5,91), radius=5, fill=(45,165,245,255))
            mouth(d,(46,75,82,101))
        elif mode == "angry":
            d.line((34,38,53,47), fill=(70,35,20,255), width=6)
            d.line((75,47,96,38), fill=(70,35,20,255), width=6)
            eyes(d)
            d.arc((42,76,86,108), 200, 340, fill=(85,35,25,255), width=7)
            d.ellipse((55,18,73,25), fill=(240,90,35,255))
        elif mode == "wink":
            d.ellipse((36,43,47,59), fill=(70,45,25,255))
            d.arc((73,44,96,61), 190, 345, fill=(70,45,25,255), width=5)
            mouth(d,(45,74,85,96))
        elif mode == "cool":
            d.rounded_rectangle((28,39,58,60), radius=7, fill=(25,30,45,255))
            d.rounded_rectangle((70,39,100,60), radius=7, fill=(25,30,45,255))
            d.line((57,48,71,48), fill=(40,35,30,255), width=5)
            d.arc((43,70,86,99), 5, 175, fill=(90,45,25,255), width=5)
        elif mode == "laugh":
            eyes(d)
            d.arc((35,33,59,56), 190, 340, fill=(80,45,25,255), width=4)
            d.arc((72,33,96,56), 190, 340, fill=(80,45,25,255), width=4)
            mouth(d,(36,68,92,101))
            for x in (22,96):
                d.ellipse((x,63,x+12,79), fill=(55,170,245,255))
        else:
            eyes(d)
            mouth(d)
        if mode in ("heart", "normal"):
            d.ellipse((23,69,36,77), fill=(245,115,105,90))
            d.ellipse((92,69,105,77), fill=(245,115,105,90))
    save(name, paint)

face("1f600", "normal")
face("1f602", "laugh")
face("1f60d", "heart")
face("1f914", "thinking")
face("1f62d", "cry")
face("1f621", "angry")
face("1f609", "wink")
face("1f60e", "cool")

def icon(name, kind):
    def paint(d, im):
        if kind == "heart":
            d.polygon([(64,101),(22,63),(20,46),(30,32),(46,31),(64,48),(82,31),(98,32),(108,46),(106,63)], fill=(230,35,70,255))
            d.arc((25,32,65,78), 185, 285, fill=(255,180,190,255), width=4)
        elif kind == "thumb":
            d.rounded_rectangle((44,58,96,103), radius=12, fill=(255,190,65,255), outline=(205,130,35,255), width=3)
            d.rounded_rectangle((24,63,48,100), radius=8, fill=(255,205,95,255), outline=(205,130,35,255), width=3)
            d.rounded_rectangle((48,27,72,69), radius=11, fill=(255,205,95,255), outline=(205,130,35,255), width=3)
        elif kind == "clap":
            d.rounded_rectangle((29,43,60,103), radius=14, fill=(255,197,95,255), outline=(205,135,45,255), width=3)
            d.rounded_rectangle((62,43,94,103), radius=14, fill=(255,205,105,255), outline=(205,135,45,255), width=3)
            for x in (37,49,70,82): d.line((x,49,x,69), fill=(235,160,70,255), width=2)
            d.line((51,27,43,15), fill=(255,150,35,255), width=4)
            d.line((77,25,85,12), fill=(255,150,35,255), width=4)
        elif kind == "wave":
            d.rounded_rectangle((43,48,90,105), radius=18, fill=(255,197,95,255), outline=(205,135,45,255), width=3)
            d.rounded_rectangle((48,17,62,73), radius=7, fill=(255,205,105,255), outline=(205,135,45,255), width=2)
            d.rounded_rectangle((65,11,79,72), radius=7, fill=(255,205,105,255), outline=(205,135,45,255), width=2)
            d.rounded_rectangle((82,21,95,75), radius=7, fill=(255,205,105,255), outline=(205,135,45,255), width=2)
        elif kind == "party":
            d.polygon([(25,88),(51,34),(96,76),(39,103)], fill=(120,75,220,255))
            d.polygon([(51,34),(64,20),(72,47)], fill=(255,195,45,255))
            for x,y,c in [(25,25,(245,70,90,255)),(98,29,(50,170,245,255)),(103,93,(255,190,45,255)),(20,96,(90,205,140,255))]:
                d.line((x-6,y,x+6,y), fill=c, width=4); d.line((x,y-6,x,y+6), fill=c, width=4)
        elif kind == "sparkles":
            for x,y,r in [(64,59,33),(30,91,13),(99,26,12)]:
                d.polygon([(x,y-r),(x+7,y-7),(x+r,y),(x+7,y+7),(x,y+r),(x-7,y+7),(x-r,y),(x-7,y-7)], fill=(255,220,70,255))
        elif kind == "pray":
            d.rounded_rectangle((39,26,61,100), radius=11, fill=(255,205,120,255), outline=(205,135,45,255), width=3)
            d.rounded_rectangle((65,26,87,100), radius=11, fill=(255,205,120,255), outline=(205,135,45,255), width=3)
            d.polygon([(39,82),(64,110),(87,82),(79,108),(64,120),(47,108)], fill=(65,135,230,255))
        elif kind == "smileheart":
            d.ellipse((34,37,94,97), fill=(255,255,255,30))
            d.arc((35,43,93,96), 15, 165, fill=(100,55,30,255), width=5)
            d.arc((48,61,80,88), 5, 175, fill=(100,45,30,255), width=5)
            d.polygon([(89,43),(78,33),(76,24),(84,20),(90,26),(97,20),(105,24),(103,34)], fill=(230,40,70,255))
    save(name, paint)

icon("2764-fe0f","heart")
icon("1f44d","thumb")
icon("1f44f","clap")
icon("1f44b","wave")
icon("1f389","party")
icon("2728","sparkles")
icon("1f64f","pray")
icon("1f970","smileheart")
