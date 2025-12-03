import React from 'react';
import { LayoutDashboard, MessageSquare, Users, Settings } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate(); // Page badalne ke liye
  const location = useLocation(); // Pata lagane ke liye hum kahan hain

  // Active check karne ka function
  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar">
      <div className="brand">
        <div style={{width: 30, height: 30, background: '#0069ff', borderRadius: 6}}></div>
        DCN Chat
      </div>
      
      {/* Dashboard Button */}
      <div 
        className={`menu-item ${isActive('/') ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <LayoutDashboard size={20} /> Dashboard
      </div>

      {/* Live Chat Button */}
      <div 
        className={`menu-item ${isActive('/chat') ? 'active' : ''}`}
        onClick={() => navigate('/chat')}
      >
        <MessageSquare size={20} /> Live Chat
      </div>

      {/* Visitors Button */}
      <div 
        className={`menu-item ${isActive('/visitors') ? 'active' : ''}`}
        onClick={() => navigate('/visitors')}
      >
        <Users size={20} /> Visitors
      </div>

      <div className="menu-item" style={{ marginTop: 'auto' }}>
        <Settings size={20} /> Settings
      </div>
    </div>
  );
};

export default Sidebar;