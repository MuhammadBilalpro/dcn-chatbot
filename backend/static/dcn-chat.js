(function() {
    const CONFIG = {
        // IP address ZAROOR check karein, localhost mat likhein agar mobile se test kar rahe hain
        wsUrl: "ws://127.0.0.1:8000/ws/visitor",
        themeColor: "#0069ff"
    };

    let sessionId = localStorage.getItem('dcn_session_id');
    if (!sessionId) {
        sessionId = 'sess_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('dcn_session_id', sessionId);
    }

    // Styles (Same as before)
    const style = document.createElement('style');
    style.innerHTML = `
        #dcn-widget-container { position: fixed; bottom: 20px; right: 20px; z-index: 99999; font-family: sans-serif; }
        #dcn-chat-btn { width: 60px; height: 60px; border-radius: 50%; background: ${CONFIG.themeColor}; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; }
        #dcn-chat-window { width: 350px; height: 450px; background: white; border-radius: 12px; box-shadow: 0 5px 20px rgba(0,0,0,0.2); display: none; flex-direction: column; position: absolute; bottom: 80px; right: 0; border: 1px solid #ddd; }
        .dcn-messages { flex: 1; padding: 15px; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
        .msg { padding: 8px 12px; border-radius: 8px; max-width: 80%; font-size: 14px; word-wrap: break-word; }
        .msg.visitor { background: ${CONFIG.themeColor}; color: white; align-self: flex-end; }
        .msg.agent { background: #f1f0f0; color: black; align-self: flex-start; }
        .dcn-input-area { padding: 10px; border-top: 1px solid #eee; display: flex; }
        .dcn-input-area input { flex: 1; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
    `;
    document.head.appendChild(style);

    // HTML Structure
    const container = document.createElement('div');
    container.id = 'dcn-widget-container';
    container.innerHTML = `
        <div id="dcn-chat-window">
            <div style="background:${CONFIG.themeColor}; color:white; padding:15px; font-weight:bold;">Support Chat</div>
            <div class="dcn-messages" id="dcn-msgs"></div>
            <div class="dcn-input-area">
                <input type="text" id="dcn-input" placeholder="Type message...">
            </div>
        </div>
        <div id="dcn-chat-btn">💬</div>
    `;
    document.body.appendChild(container);

    // WebSocket Logic
    let socket;
    function connect() {
        socket = new WebSocket(`${CONFIG.wsUrl}/${sessionId}`);
        
        socket.onopen = () => console.log("✅ Widget Connected");
        
        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'new_message') {
                addMsg(data.content, 'agent');
            }
        };

        socket.onclose = () => {
            console.log("❌ Disconnected. Reconnecting...");
            setTimeout(connect, 3000);
        };
    }
    connect();

    function addMsg(text, sender) {
        const div = document.createElement('div');
        div.className = `msg ${sender}`;
        div.innerText = text;
        const area = document.getElementById('dcn-msgs');
        area.appendChild(div);
        area.scrollTop = area.scrollHeight;
    }

    // Events
    document.getElementById('dcn-chat-btn').onclick = () => {
        const win = document.getElementById('dcn-chat-window');
        win.style.display = win.style.display === 'none' ? 'flex' : 'none';
    };

    const input = document.getElementById('dcn-input');
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && input.value.trim()) {
            const text = input.value.trim();
            socket.send(JSON.stringify({ content: text })); // Send to Backend
            addMsg(text, 'visitor'); // Show locally
            input.value = '';
        }
    });
})();