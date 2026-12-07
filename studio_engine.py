import os
import textwrap
import feedparser
import requests
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from moviepy.editor import ImageClip, AudioArrayClip, CompositeVideoClip

# কনফিগারেশন (GitHub Secrets থেকে আসবে)
RSS_URL = "https://trttvoyage.com"
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "@trttnews24bd")
STATE_FILE = "last_video_id.txt"

def fetch_latest_news():
    feed = feedparser.parse(RSS_URL)
    if not feed.entries:
        raise Exception("RSS ফিডে কোনো পোস্ট পাওয়া যায়নি!")
    entry = feed.entries[0]
    return entry.id, entry.title, entry.link

def is_already_published(post_id):
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE, "r") as f:
            return f.read().strip() == post_id
    return False

def save_state(post_id):
    with open(STATE_FILE, "w") as f:
        f.write(post_id)

def generate_viking_bass_audio(duration=10, fps=44100):
    """কোনো এক্সটার্নাল ফাইল ছাড়াই গভীর ভাইকিং ড্রাম ও বেস অডিও তৈরি করে"""
    t = np.linspace(0, duration, int(fps * duration), False)
    beat_freq = 1.5  # প্রতি সেকেন্ডে ১.৫ বিট
    envelope = np.exp(-5 * (t % (1.0 / beat_freq)))
    bass = np.sin(2 * np.pi * 55 * t) * envelope
    sub_bass = np.sin(2 * np.pi * 35 * t) * 0.6
    audio = (bass + sub_bass) * 0.5
    stereo_audio = np.column_stack((audio, audio))
    return AudioArrayClip(stereo_audio, fps=fps)

def create_video_frame(title):
    """1080x1920 (Shorts/Reels সাইজ) Ashes King থিমের কার্ড তৈরি করে"""
    W, H = 1080, 1920
    img = Image.new("RGB", (W, H), color=(10, 10, 14))
    draw = ImageDraw.Draw(img)

    # ফায়ার বর্ডার ও ডিজাইন
    draw.rectangle([30, 30, W-30, H-30], outline=(255, 85, 0), width=8)
    draw.rectangle([50, 50, W-50, H-50], outline=(255, 170, 0), width=3)

    # ফন্ট লোড (লিনাক্স ডিফল্ট ফন্ট)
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

    # মূল নিউজ টাইটেল র‍্যাপিং
    wrapped_lines = textwrap.wrap(title, width=26)
    y_text = 480
    for line in wrapped_lines[:8]:
        draw.text((90, y_text), line, fill=(245, 245, 245), font=font_title)
        y_text += 95

    # ফুটার ব্র্যান্ডিং
    draw.line([(90, H-320), (W-90, H-320)], fill=(255, 85, 0), width=4)
    draw.text((90, H-270), "👑 ASHES FALL KING EDITION", fill=(255, 85, 0), font=font_header)
    draw.text((90, H-190), "I AM NOT A USER. I AM THE OS!", fill=(180, 180, 190), font=font_footer)
    draw.text((90, H-130), "Read Full Proof: trttvoyage.com", fill=(0, 240, 255), font=font_footer)

    frame_path = "news_frame.png"
    img.save(frame_path)
    return frame_path

def build_video(frame_path, output_path="dr_dk_short.mp4"):
    duration = 10
    clip = ImageClip(frame_path).set_duration(duration)
    # হালকা জুম-ইন অ্যানিমেশন (Ken Burns Effect)
    animated_clip = clip.resize(lambda t: 1 + 0.03 * t)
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
    post_id, title, link = fetch_latest_news()
    if is_already_published(post_id):
        print("✅ এই পোস্টের ভিডিও ইতিমধ্যে তৈরি ও পাবলিশ করা হয়েছে।")
    else:
        print(f"🚀 নতুন পোস্ট পাওয়া গেছে: {title}")
        frame = create_video_frame(title)
        video_file = build_video(frame)
        send_to_telegram(video_file, title, link)
        save_state(post_id)
        print("🎯 ভিডিও তৈরি এবং পাবলিশ সম্পন্ন!")
