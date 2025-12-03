from fastapi import WebSocket
from typing import Dict
import json

class ConnectionManager:
    def __init__(self):
        # Visitors: Key = sessionId, Value = WebSocket
        self.visitor_connections: Dict[str, WebSocket] = {}
        # Agents: Key = agentId, Value = WebSocket
        self.agent_connections: Dict[str, WebSocket] = {}

    async def connect_visitor(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        self.visitor_connections[session_id] = websocket
        print(f"✅ Visitor Connected: {session_id}")
        # Jaise hi visitor aaye, Agents ko batao
        await self.broadcast_to_agents({
            "type": "visitor_connected",
            "sessionId": session_id
        })

    async def connect_agent(self, websocket: WebSocket, agent_id: str):
        await websocket.accept()
        self.agent_connections[agent_id] = websocket
        print(f"🕵️ Agent Connected: {agent_id}")

    def disconnect_visitor(self, session_id: str):
        if session_id in self.visitor_connections:
            del self.visitor_connections[session_id]
            print(f"❌ Visitor Disconnected: {session_id}")

    def disconnect_agent(self, agent_id: str):
        if agent_id in self.agent_connections:
            del self.agent_connections[agent_id]
            print(f"❌ Agent Disconnected: {agent_id}")

    # Visitor -> All Agents
    async def send_to_agents(self, message: dict):
        to_remove = []
        for agent_id, connection in self.agent_connections.items():
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                print(f"⚠️ Error sending to agent {agent_id}: {e}")
                to_remove.append(agent_id)
        
        # Dead connections safai
        for agent_id in to_remove:
            self.disconnect_agent(agent_id)

    # Agent -> Specific Visitor
    async def send_to_visitor(self, session_id: str, message: dict):
        if session_id in self.visitor_connections:
            try:
                await self.visitor_connections[session_id].send_text(json.dumps(message))
            except Exception as e:
                print(f"⚠️ Error sending to visitor {session_id}: {e}")
                self.disconnect_visitor(session_id)
        else:
            print(f"⚠️ Visitor {session_id} not found/offline")

    async def broadcast_to_agents(self, message: dict):
        await self.send_to_agents(message)

manager = ConnectionManager()