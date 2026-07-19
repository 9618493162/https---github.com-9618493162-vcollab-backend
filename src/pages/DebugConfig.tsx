import React from 'react';

const DebugConfig: React.FC = () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  const mode = import.meta.env.MODE;
  const dev = import.meta.env.DEV;
  const prod = import.meta.env.PROD;

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>Environment Configuration Debug</h1>
      
      <div style={{ marginTop: '20px', background: '#f5f5f5', padding: '15px', borderRadius: '8px' }}>
        <h2>Current Configuration:</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}><strong>VITE_API_URL:</strong></td>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>
                <code style={{ background: '#fff', padding: '4px 8px', borderRadius: '4px' }}>
                  {apiUrl || 'undefined'}
                </code>
              </td>
            </tr>
            <tr>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}><strong>MODE:</strong></td>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{mode}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}><strong>DEV:</strong></td>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{dev ? 'true' : 'false'}</td>
            </tr>
            <tr>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}><strong>PROD:</strong></td>
              <td style={{ padding: '8px', borderBottom: '1px solid #ddd' }}>{prod ? 'true' : 'false'}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '20px', background: '#fff3cd', padding: '15px', borderRadius: '8px', border: '1px solid #ffc107' }}>
        <h2>⚠️ Expected Values:</h2>
        <ul>
          <li><strong>VITE_API_URL</strong> should be: <code>https://vcollab-backend-production.up.railway.app/api</code></li>
          <li>It must end with <code>/api</code></li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', background: '#d4edda', padding: '15px', borderRadius: '8px', border: '1px solid #28a745' }}>
        <h2>✅ Test API Call:</h2>
        <button 
          onClick={async () => {
            try {
              const response = await fetch(`${apiUrl}/health`);
              const data = await response.json();
              alert(`Success! Backend responded:\n${JSON.stringify(data, null, 2)}`);
            } catch (error: any) {
              alert(`Error: ${error.message}\n\nFull URL tried: ${apiUrl}/health`);
            }
          }}
          style={{
            padding: '10px 20px',
            background: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Test Backend Connection
        </button>
      </div>
    </div>
  );
};

export default DebugConfig;
