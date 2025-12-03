import React from 'react';

const DashboardHome = () => {
  return (
    <div style={{ padding: 20 }}>
      <h1>Dashboard Overview</h1>
      <p>Yahan graphs aur stats aayenge (Phase 3 mein).</p>
      <div style={{ marginTop: 20, display: 'flex', gap: 20 }}>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 200 }}>
          <h3>Total Chats</h3>
          <h2>120</h2>
        </div>
        <div style={{ background: 'white', padding: 20, borderRadius: 8, width: 200 }}>
          <h3>Active Agents</h3>
          <h2>3</h2>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;