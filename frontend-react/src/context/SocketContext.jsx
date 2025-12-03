import React, { createContext, useRef, useEffect, useState } from 'react';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const [messages, setMessages] = useState([]);
    const [activeVisitors, setActiveVisitors] = useState([]);
    const socket = useRef(null);
    const agentId = "agent_admin"; 

    useEffect(() => {
        // Backend se connect
        socket.current = new WebSocket(`ws://127.0.0.1:8000/ws/agent/${agentId}`);

        socket.current.onopen = () => console.log("✅ Dashboard Connected via WebSocket");

        socket.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log("📩 Incoming Data:", data); // Debugging ke liye

            if (data.type === "new_message") {
                // Naya message list mein add karein
                setMessages((prev) => [...prev, data]);
            } 
            else if (data.type === "visitor_connected") {
                // Sirf tab add karein agar pehle se list mein na ho (Glitch Fix)
                setActiveVisitors((prev) => {
                    if (prev.find(v => v.sessionId === data.sessionId)) return prev;
                    return [...prev, { sessionId: data.sessionId, online: true }];
                });
            }
            else if (data.type === "visitor_disconnected") {
                // Offline hone par list se na hatayein, bas status update karein (Optional)
                // Abhi ke liye hum kuch nahi karte taaki chat gayab na ho
                console.log("Visitor disconnected:", data.sessionId);
            }
        };

        return () => { if (socket.current) socket.current.close(); };
    }, []);

    const sendMessage = (sessionId, content) => {
        if (socket.current && socket.current.readyState === WebSocket.OPEN) {
            const payload = { sessionId, content, type: "message" };
            socket.current.send(JSON.stringify(payload));
            
            // Agent ka khud ka message screen par dikhane ke liye
            setMessages((prev) => [...prev, { 
                sessionId: sessionId, // <-- Ye match hona chahiye selection se
                content: content, 
                sender: "agent",
                type: "new_message"
            }]);
        }
    };

    return (
        <SocketContext.Provider value={{ messages, sendMessage, activeVisitors }}>
            {children}
        </SocketContext.Provider>
    );
};