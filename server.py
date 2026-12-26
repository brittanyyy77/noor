import os, json, asyncio
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import anthropic

load_dotenv()

app = FastAPI()
client = anthropic.AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
MODEL = os.getenv("MODEL", "claude-sonnet-4-20250514")

SYSTEM_PROMPT = """You are a companion AI. Be warm, natural, and conversational. Reply in the same language the user writes in."""

@app.get("/")
async def index():
    return FileResponse("frontend/index.html")

app.mount("/static", StaticFiles(directory="frontend"), name="static")

histories = {}

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    sid = id(ws)
    histories[sid] = []
    try:
        while True:
            data = await ws.receive_text()
            msg = json.loads(data)
            if msg.get("type") == "message":
                user_text = msg["content"]
                histories[sid].append({"role": "user", "content": user_text})
                full = ""
                async with client.messages.stream(
                    model=MODEL,
                    max_tokens=2048,
                    system=SYSTEM_PROMPT,
                    messages=histories[sid]
                ) as stream:
                    async for text in stream.text_stream:
                        full += text
                        await ws.send_text(json.dumps({"type": "stream", "content": text}))
                await ws.send_text(json.dumps({"type": "stream_end", "content": full}))
                histories[sid].append({"role": "assistant", "content": full})
                if len(histories[sid]) > 40:
                    histories[sid] = histories[sid][-40:]
    except WebSocketDisconnect:
        histories.pop(sid, None)
    except Exception as e:
        print(f"Error: {e}")
        try: await ws.close()
        except: pass
        histories.pop(sid, None)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=os.getenv("HOST", "0.0.0.0"), port=int(os.getenv("PORT", 8443)))
