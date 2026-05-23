import React, { useState, useEffect } from 'react';
import { validateApiKey } from '../utils/geminiService';

export default function Sidebar({ activeTab, setActiveTab, apiKey, setApiKey }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [isValidating, setIsValidating] = useState(false);
  const [status, setStatus] = useState(apiKey ? 'active' : 'offline');

  useEffect(() => {
    if (apiKey) {
      setStatus('active');
    } else {
      setStatus('offline');
    }
  }, [apiKey]);

  const handleSaveKey = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setApiKey('');
      localStorage.removeItem('resumorph_gemini_key');
      setStatus('offline');
      return;
    }

    setIsValidating(true);
    const valid = await validateApiKey(keyInput);
    setIsValidating(false);

    if (valid) {
      setApiKey(keyInput);
      localStorage.setItem('resumorph_gemini_key', keyInput);
      setStatus('active');
    } else {
      alert("Invalid Gemini API Key. Please verify your credentials and try again.");
      setStatus('offline');
    }
  };

  const handleClearKey = () => {
    setApiKey('');
    setKeyInput('');
    localStorage.removeItem('resumorph_gemini_key');
    setStatus('offline');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'ats', label: 'ATS Decompiler', icon: '🔍' },
    { id: 'xyz', label: 'X-Y-Z Optimizer', icon: '🎯' },
    { id: 'alignment', label: 'Job Alignment', icon: '🧩' },
    { id: 'interview', label: 'Mock Interview', icon: '💬' }
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-logo">
          <div className="logo-icon">R</div>
          <h1 className="logo-text">Resu<span className="gradient-text">Morph</span></h1>
        </div>

        <ul className="sidebar-menu">
          {menuItems.map((item) => (
            <li key={item.id}>
              <a
                className={`menu-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <span>{item.icon}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-footer">
        <div className="api-settings-panel">
          <div className="api-status">
            <div className={`api-indicator ${status === 'active' ? 'active' : ''}`}></div>
            <span>{status === 'active' ? 'AI PREMIUM ACTIVE' : 'LOCAL ENGINE MODE'}</span>
          </div>

          <form onSubmit={handleSaveKey} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              type="password"
              placeholder="Paste Gemini API Key..."
              className="input"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              style={{ fontSize: '0.8rem', padding: '8px 12px' }}
            />
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ flex: 1, padding: '6px 12px', fontSize: '0.75rem' }}
                disabled={isValidating}
              >
                {isValidating ? 'Validating...' : 'Connect'}
              </button>
              
              {apiKey && (
                <button 
                  type="button" 
                  onClick={handleClearKey} 
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  Clear
                </button>
              )}
            </div>
          </form>
          
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', lineHeight: '1.3' }}>
            Keys are processed locally inside your browser and never saved to external servers.
          </p>
        </div>
      </div>
    </aside>
  );
}
