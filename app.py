import os
import json
import requests
import webbrowser
from threading import Timer
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder='.')
CORS(app)

# 默认转发到根目录的静态文件
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_proxy(path):
    return send_from_directory('.', path)

@app.route('/api/ai/generate', methods=['POST'])
def generate_content():
    data = request.json
    prompt = data.get('prompt')
    base_url = data.get('base_url', 'https://api.openai.com/v1')
    api_key = data.get('api_key')
    model = data.get('model', 'gpt-3.5-turbo')

    if not prompt or not api_key:
        return jsonify({"error": "Missing prompt or api_key"}), 400

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}"
    }

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": "你是一个专业的公文写作专家。请直接返回公文正文内容，不要包含标题和落款。"
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.7
    }

    try:
        response = requests.post(f"{base_url}/chat/completions", headers=headers, json=payload)
        response.raise_for_status()
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def open_browser():
    webbrowser.open_new("http://127.0.0.1:5000")

if __name__ == '__main__':
    print("红头文件生成器 AI 代理服务器已启动")
    print("访问地址: http://127.0.0.1:5000")
    # 延迟 1.5 秒后自动打开浏览器
    Timer(1.5, open_browser).start()
    app.run(port=5000)
