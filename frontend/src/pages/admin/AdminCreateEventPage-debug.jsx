import React from 'react';

const AdminCreateEventPage = () => {
  // Log to console
  console.log('=== AdminCreateEventPage DEBUG ===');
  console.log('Component loaded at:', new Date().toISOString());
  
  return React.createElement('div', {
    style: { 
      minHeight: '100vh', 
      backgroundColor: '#ff0000', // Red background to make it obvious
      color: 'white', 
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px'
    }
  }, [
    React.createElement('h1', { key: 'title' }, 'ADMIN CREATE EVENT - DEBUG'),
    React.createElement('p', { key: 'text' }, 'This is a minimal test component'),
    React.createElement('p', { key: 'time' }, `Loaded at: ${new Date().toLocaleString()}`)
  ]);
};

export default AdminCreateEventPage;