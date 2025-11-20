import React from 'react';

// Simple test component without any authentication or context dependencies
const TestPage = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#000000',
      color: '#ffffff',
      padding: '40px',
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1 style={{ color: '#ff4444', fontSize: '48px', marginBottom: '20px' }}>
        🎉 SUCCESS! 🎉
      </h1>
      <h2 style={{ fontSize: '32px', marginBottom: '20px' }}>
        Admin Create Event Page is Loading
      </h2>
      <div style={{ fontSize: '18px', lineHeight: '1.6' }}>
        <p>✅ Component rendered successfully</p>
        <p>✅ Route is working: /admin/events/create</p>
        <p>✅ No white page!</p>
        <hr style={{ margin: '20px 0', borderColor: '#333' }} />
        <p>Time: {new Date().toLocaleString()}</p>
        <p>URL: {window.location.href}</p>
      </div>
    </div>
  );
};

export default TestPage;