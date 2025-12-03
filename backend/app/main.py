from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.websocket_manager import manager
from app.database import messages_collection, visitors_collection
from datetime import datetime
import json

# App Setup
app = FastAPI(title="DCN Chatbot (Pro Version)")

# Security (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Widget File Serve karna
app.mount("/static", StaticFiles(directory="static"), name="static")

# --- Startup Check ---
@app.on_event("startup")
async def startup_db_client():
    try:
        # Check karein agar DB zinda hai
        await messages_collection.database.command("ping")
        print("✅ DATABASE CONNECTED SUCCESSFULLY!")
    except Exception as e:
        print(f"❌ DATABASE ERROR: {e}")

# --- WEBSOCKETS (Real Logic) ---

@app.websocket("/ws/visitor/{session_id}")
async def websocket_visitor(websocket: WebSocket, session_id: str):
    await manager.connect_visitor(websocket, session_id)
    try:
        while True:
            data = await websocket.receive_text()
            msg_data = json.loads(data)
            
            # 1. SAVE TO MONGODB (Asli Save)
            message_doc = {
                "sessionId": session_id,
                "sender": "visitor",
                "content": msg_data.get("content"),
                "timestamp": datetime.utcnow()
            }
            await messages_collection.insert_one(message_doc)
            
            # 2. AGENT KO BHEJEIN
            await manager.send_to_agents({
                "type": "new_message",
                "sessionId": session_id,
                "content": msg_data.get("content"),
                "sender": "visitor"
            })

    except WebSocketDisconnect:
        manager.disconnect_visitor(session_id)
        await manager.broadcast_to_agents({"type": "visitor_disconnected", "sessionId": session_id})

@app.websocket("/ws/agent/{agent_id}")
async def websocket_agent(websocket: WebSocket, agent_id: str):
    await manager.connect_agent(websocket, agent_id)
    try:
        while True:
            data = await websocket.receive_text()
            msg_data = json.loads(data)
            target_session = msg_data.get("sessionId")
            
            # 1. SAVE TO MONGODB
            message_doc = {
                "sessionId": target_session,
                "sender": "agent",
                "agentId": agent_id,
                "content": msg_data.get("content"),
                "timestamp": datetime.utcnow()
            }
            await messages_collection.insert_one(message_doc)

            # 2. VISITOR KO BHEJEIN
            await manager.send_to_visitor(target_session, {
                "type": "new_message",
                "content": msg_data.get("content"),
                "sender": "agent"
            })
            
    except WebSocketDisconnect:
        manager.disconnect_agent(agent_id)

# --- HISTORY API (Taaki refresh karne par chat wapas aaye) ---
@app.get("/api/chat/history/{session_id}")
async def get_history(session_id: str):
    # Database se purane messages dhoond kar lao
    cursor = messages_collection.find({"sessionId": session_id}).sort("timestamp", 1)
    messages = await cursor.to_list(length=1000)
    
    # ObjectId ko string mein badalna zaroori hai
    for msg in messages:
        msg["_id"] = str(msg["_id"])
    return messages

@app.post("/api/visitor/update")
async def update_visitor(data: dict):
    await visitors_collection.update_one(
        {"sessionId": data["sessionId"]},
        {"$set": data},
        upsert=True
    )
    return {"status": "ok"}