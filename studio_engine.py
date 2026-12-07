import os
import re
import textwrap
from io import BytesIO
import feedparser
import requests
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance, ImageFilter
from moviepy.editor import ImageClip, AudioArrayClip, CompositeVideoClip

# কনফিগারেশন (GitHub Secrets থেকে আসবে)
RSS_URL = "https://trttvoyage.com"
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "@trttnews24bd")
STATE_FILE = "last_video_id.txt"

def extract_image_url(entry):
    """RSS ফিডের মিডিয়া থাম্বনেইল বা পোস্টের HTML ভেতর থেকে মূল ছবিটি খুঁজে বের করে"""
    # ১. media_thumbnail চেক
    if "media_thumbnail" in entry and entry.media_thumbnail:
        url = entry.media_thumbnail[0].get("url", "")
        # Blogger-এর ছোট থাম্বনেইল (s72-c) কে ফুল রেজোলিউশনে (s1600) রূপান্তর
        return re.sub(r'/s\d+(-c)?/', '/s1600/', url)
    
    # ২. পোস্টের কন্টেন্ট থেকে প্রথম <img> ট্যাগ খোঁজা
    content = ""
    if "content" in entry:
        content = entry.content[0].value
    elif "summary" in entry:
        content = entry.summary
        
    match = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', content)
    if match:
        return re.sub(r'/s\d+(-c)?/', '/s1600/', match.group(1))
    return None

def fetch_latest_news():
    feed = feedparser.parse(RSS_URL)
    if not feed.entries:
        raise Exception("RSS ফিডে কোনো পোস্ট পাওয়া যায়নি!")
    entry = feed.entries[0]
    img_url = extract_image_url(entry)
    return entry.id, entry.title, entry.link, img_url

def is_already_published(post_id):
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE, "r") as f:
            return f.read().strip() == post_id
    return False

def save_state(post_id):
    with open(STATE_FILE, "w") as f:
        f.write(post_id)

def generate_viking_bass_audio(duration=10, fps=44100):
    """গভীর ভাইকিং ড্রাম ও বেস অডিও তৈরি করে"""
    t = np.linspace(0, duration, int(fps * duration), False)
    beat_freq = 1.5
    envelope = np.exp(-5 * (t % (1.0 / beat_freq)))
    bass = np.sin(2 * np.pi * 55 * t) * envelope
    sub_bass = np.sin(2 * np.pi * 35 * t) * 0.6
    audio = (bass + sub_bass) * 0.5
    stereo_audio = np.column_stack((audio, audio))
    return AudioArrayClip(stereo_audio, fps=fps)

def prepare_background(img_url, W=1080, H=1920):
    """থাম্বনেইল ছবি ডাউনলোড করে 9:16 ফ্রেমে ফিট ও ডার্ক ওভারলে দেয়"""
    if img_url:
        try:
            res = requests.get(img_url, timeout=15)
            if res.status_code == 200:
                bg = Image.open(BytesIO(res.content)).convert("RGB")
                # ছবির অনুপাত ঠিক রেখে 1080x1920 সাইজে ক্রপ ও রিসাইজ
                img_ratio = bg.width / bg.height
                target_ratio = W / H
                if img_ratio > target_ratio:
                    new_width = int(bg.height * target_ratio)
                    left = (bg.width - new_width) // 2
                    bg = bg.crop((left, 0, left + new_width, bg.height))
                else:
                    new_height = int(bg.width / target_ratio)
                    top = (bg.height - new_height) // 2
                    bg = bg.crop((0, top, bg.width, top + new_height))
                
                bg = bg.resize((W, H), Image.Resampling.LANCZOS)
                # লেখা স্পষ্ট দেখানোর জন্য হালকা ব্লার ও ডার্কনেস যুক্ত করা
                bg = bg.filter(ImageFilter.GaussianBlur(radius=3))
                enhancer = ImageEnhance.Brightness(bg)
                bg = enhancer.enhance(0.38)
                return bg
        except Exception as e:
            print(f"⚠️ ছবি লোড করতে সমস্যা হয়েছে, ডিফল্ট ব্যাকগ্রাউন্ড ব্যবহৃত হচ্ছে: {e}")
            
    return Image.new("RGB", (W, H), color=(10, 10, 14))

def create_video_frame(title, img_url):
    """Featured Image-এর ওপর Ashes King থিমের কার্ড তৈরি করে"""
    W, H = 1080, 1920
    img = prepare_background(img_url, W, H)
    draw = ImageDraw.Draw(img)

    # ফায়ার বর্ডার ও ডিজাইন
    draw.rectangle([30, 30, W-30, H-30], outline=(255, 85, 0), width=8)
    draw.rectangle([50, 50, W-50, H-50], outline=(255, 170, 0), width=3)

    try:
        font_header = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 48)
        font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 62)
        font_footer = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 36)
    except:
        font_header = font_title = font_footer = ImageFont.load_default()

    # হেডার টেক্সট
    draw.text((90, 140), "🔥 DR-DK SOVEREIGN AI OS", fill=(255, 170, 0), font=font_header)
    draw.text((90, 210), "TRTT VOYAGE | BREAKING NEWS", fill=(0, 240, 255), font=font_footer)
    draw.line([(90, 280), (W-90, 280)], fill=(255, 85, 0), width=4)

    # মূল নিউজ টাইটেল (হালকা শ্যাডোসহ যাতে ছবির ওপর স্পষ্ট বোঝা যায়)
    wrapped_lines = textwrap.wrap(title, width=25)
    y_text = 480
    for line in wrapped_lines[:8]:
        draw.text((94, y_text + 4), line, fill=(0, 0, 0), font=font_title)  # শ্যাডো
        draw.text((90, y_text), line, fill=(255, 255, 255), font=font_title)  # মূল লেখা
        y_text += 95

    # ফুটার ব্র্যান্ডিং
    draw.line([(90, H-320), (W-90, H-320)], fill=(255, 85, 0), width=4)
    draw.text((90, H-270), "👑 ASHES FALL KING EDITION", fill=(255, 170, 0), font=font_header)
    draw.text((90, H-190), "I AM NOT A USER. I AM THE OS!", fill=(220, 220, 230), font=font_footer)
    draw.text((90, H-130), "Read Full Proof: trttvoyage.com", fill=(0, 240, 255), font=font_footer)

    frame_path = "news_frame.png"
    img.save(frame_path)
    return frame_path

def build_video(frame_path, output_path="dr_dk_short.mp4"):
    duration = 10
    clip = ImageClip(frame_path).set_duration(duration)
    animated_clip = clip.resize(lambda t: 1 + 0.04 * t)
    final_video = CompositeVideoClip([animated_clip.set_position("center")], size=(1080, 1920))
    
    audio = generate_viking_bass_audio(duration=duration)
    final_video = final_video.set_audio(audio)
    final_video.write_videofile(output_path, fps=24, codec="libx264", audio_codec="aac", verbose=False, logger=None)
    return output_path

def send_to_telegram(video_path, title, link):
    if not BOT_TOKEN:
        print("⚠️ TELEGRAM_BOT_TOKEN সেট করা নেই। ভিডিও লোকালি সেভ হয়েছে।")
        return
    url = f"https://telegram.org{BOT_TOKEN}/sendVideo"
    caption = (
        f"🔥 <b>DR-DK AI VIDEO STUDIO | BREAKING</b>\n\n"
        f"🦅 <b>{title}</b>\n\n"
        f"🔗 <b>Full Proof:</b> {link}\n"
        f"👑 <i>#TRTTVoyage #AshesKing #SovereignAIOS</i>"
    )
    with open(video_path, "rb") as video:
        res = requests.post(
            url,
            data={"chat_id": CHAT_ID, "caption": caption, "parse_mode": "HTML"},
            files={"video": video}
        )
    print("Telegram Response:", res.status_code)

if __name__ == "__main__":
    post_id, title, link, img_url = fetch_latest_news()
    if is_already_published(post_id):
        print("✅ এই পোস্টের ভিডিও ইতিমধ্যে তৈরি ও পাবলিশ করা হয়েছে।")
    else:
        print(f"🚀 নতুন পোস্ট পাওয়া গেছে: {title}")
        print(f"🖼️ Featured Image URL: {img_url}")
        frame = create_video_frame(title, img_url)
        video_file = build_video(frame)
        send_to_telegram(video_file, title, link)
        save_state(post_id)
        print("🎯 ভিডিও তৈরি এবং পাবলিশ সম্পন্ন!")
