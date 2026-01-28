from flask import Flask, request, jsonify
from flask_cors import CORS
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound
import re

app = Flask(__name__)
CORS(app) # Allow all origins

def extract_video_id(url):
    match = re.search(r"(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)", url)
    return match.group(1) if match else None

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "operational", "service": "Corpus Forge Backend (Flask)"})

@app.route('/api/transcript', methods=['POST'])
def get_transcript():
    data = request.get_json()
    if not data or 'url' not in data:
        return jsonify({"detail": "Missing URL"}), 400
        
    url = data['url']
    language = data.get('language', 'en')
    
    video_id = extract_video_id(url)
    if not video_id:
        return jsonify({"detail": "Invalid YouTube URL"}), 400

    try:
        # Fetch transcript using legacy/robust method
        transcript_data = YouTubeTranscriptApi.get_transcript(video_id, languages=[language, 'en'])
        
        # Format
        formatted = [{"start": i['start'], "text": i['text'], "duration": i['duration']} for i in transcript_data]
        
        return jsonify({"videoId": video_id, "transcript": formatted})

    except TranscriptsDisabled:
        return jsonify({"detail": "Transcripts are disabled for this video"}), 403
    except NoTranscriptFound:
        return jsonify({"detail": "No transcript found"}), 404
    except Exception as e:
        return jsonify({"detail": str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000)
