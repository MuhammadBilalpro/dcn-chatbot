import React, { useContext, useState, useEffect } from 'react';
import { SocketContext } from '../context/SocketContext';
import { Send, User, MessageCircle } from 'lucide-react';

const LiveChat = () => {
    const { messages, sendMessage, activeVisitors } = useContext(SocketContext);
    const [selectedSession, setSelectedSession] = useState(null);
    const [inputText, setInputText] = useState("");

    // Auto-select first visitor if none selected
    useEffect(() => {
        if (!selectedSession && activeVisitors.length > 0) {
            setSelectedSession(activeVisitors[0].sessionId);
        }
    }, [activeVisitors]);

    // Filter Messages: Sirf woh messages dikhao jo selected visitor ke hain
    // Hum "Check" laga rahe hain ke msg.sessionId exist karta hai ya nahi
    const currentChat = messages.filter(msg => 
        msg.sessionId && msg.sessionId === selectedSession
    );

    const handleSend = () => {
        if (!inputText.trim() || !selectedSession) return;
        sendMessage(selectedSession, inputText);
        setInputText("");
    };

    return (
        <div className="chat-layout">
            {/* LEFT: Visitor List */}
            <div className="visitors-list">
                <div className="list-header">Active Visitors ({activeVisitors.length})</div>
                
                {activeVisitors.length === 0 && (
                    <div style={{padding:20, textAlign:'center', color:'#888'}}>
                        Currently no one is online.
                    </div>
                )}

                {activeVisitors.map((v) => (
                    <div 
                        key={v.sessionId} 
                        onClick={() => setSelectedSession(v.sessionId)}
                        className={`visitor-item ${selectedSession === v.sessionId ? 'active' : ''}`}
                    >
                        <div style={{display:'flex', alignItems:'center', gap:10}}>
                            <div className="status-dot online"></div>
                            <div>
                                <div style={{fontWeight:'bold'}}>Visitor</div>
                                <div style={{fontSize:11, color:'#666', fontFamily:'monospace'}}>
                                    {v.sessionId.substring(0, 8)}...
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* MIDDLE: Chat Area */}
            <div className="chat-window">
                {selectedSession ? (
                    <>
                        <div className="chat-header">
                            Visitor ID: {selectedSession}
                        </div>
                        
                        <div className="messages-area">
                            {currentChat.length === 0 && (
                                <div style={{textAlign:'center', color:'#ccc', marginTop:50}}>
                                    No messages yet. Say Hello! 👋
                                </div>
                            )}
                            
                            {currentChat.map((msg, idx) => (
                                <div key={idx} className={`message ${msg.sender}`}>
                                    {msg.content}
                                </div>
                            ))}
                        </div>

                        <div className="input-area">
                            <input 
                                placeholder="Type a message..." 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button className="send-btn" onClick={handleSend}>
                                <Send size={18} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', color:'#ccc'}}>
                        <MessageCircle size={48} style={{marginBottom:10}} />
                        <p>Select a visitor to start chatting</p>
                    </div>
                )}
            </div>

            {/* RIGHT: Details Panel */}
            <div className="details-panel">
                <div style={{textAlign:'center', padding:20}}>
                    <div style={{width:50, height:50, background:'#e2e8f0', borderRadius:'50%', margin:'0 auto 10px', display:'flex', alignItems:'center', justifyContent:'center'}}>
                        <User size={24} color="#4a5568"/>
                    </div>
                    <h4>Unknown Visitor</h4>
                    <small>{selectedSession}</small>
                </div>
            </div>
        </div>
    );
};

export default LiveChat;