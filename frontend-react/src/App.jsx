import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import Sidebar from './components/Sidebar';

// Pages import karein
import LiveChat from './pages/LiveChat';
import DashboardHome from './pages/DashboardHome';
import VisitorsPage from './pages/VisitorsPage';

function App() {
  return (
    <BrowserRouter> {/* Router shuru */}
      <SocketProvider>
        <div className="app-container">
          <Sidebar />
          
          <div className="main-content">
            <Routes>
              {/* Jab website khule, to Dashboard dikhao */}
              <Route path="/" element={<DashboardHome />} />
              
              {/* Jab /chat par jaye, to LiveChat dikhao */}
              <Route path="/chat" element={<LiveChat />} />
              
              {/* Jab /visitors par jaye */}
              <Route path="/visitors" element={<VisitorsPage />} />
            </Routes>
          </div>
        
        </div>
      </SocketProvider>
    </BrowserRouter>
  );
}

export default App;