import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ResumeUploader from './components/ResumeUploader';
import AtsDecompiler from './components/AtsDecompiler';
import BulletOptimizer from './components/BulletOptimizer';
import MatchMatrix from './components/MatchMatrix';
import MockInterview from './components/MockInterview';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [apiKey, setApiKey] = useState('');
  const [parsedData, setParsedData] = useState(null);
  const [rawText, setRawText] = useState('');
  const [isParsing, setIsParsing] = useState(false);

  // Load API Key from local storage on startup
  useEffect(() => {
    const savedKey = localStorage.getItem('resumorph_gemini_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
  }, []);

  const handleAnalysisComplete = (data) => {
    setParsedData(data);
    setActiveTab('dashboard'); // return to dashboard showing statistics overview
  };

  const handleReset = () => {
    setParsedData(null);
    setRawText('');
  };

  const getAtsHealthScore = () => {
    if (!parsedData) return 100;
    const errors = parsedData.flags.filter(f => f.type === 'error').length;
    const warnings = parsedData.flags.filter(f => f.type === 'warning').length;
    return Math.max(10, 100 - (errors * 25) - (warnings * 12));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        if (!parsedData) {
          return (
            <ResumeUploader
              onAnalysisComplete={handleAnalysisComplete}
              onSetRawText={setRawText}
              isParsing={isParsing}
              setIsParsing={setIsParsing}
              apiKey={apiKey}
            />
          );
        }
        
        // Premium Overview Dashboard
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Greeting Header */}
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>
                  Welcome back, <span className="gradient-text">{parsedData.name}</span>
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Your resume has been decompiled. Use the sidebar tabs to access advanced optimizations.
                </p>
              </div>

              <button onClick={handleReset} className="btn btn-secondary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>
                🔄 Ingest New Resume
              </button>
            </div>

            {/* Quick Stats Dashboard grid */}
            <div className="status-grid">
              <div className="glass-card status-card">
                <span className="status-label">Ingested Skills</span>
                <span className="status-value" style={{ color: 'var(--accent-cyan)' }}>
                  {parsedData.skills.length}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Indexed tags extracted</span>
              </div>

              <div className="glass-card status-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('ats')}>
                <span className="status-label">ATS Layout Health</span>
                <span className="status-value" style={{ color: getAtsHealthScore() >= 80 ? 'var(--accent-green)' : 'var(--accent-yellow)' }}>
                  {getAtsHealthScore()}%
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {parsedData.flags.filter(f => f.type !== 'success').length} layout warnings flag
                </span>
              </div>

              <div className="glass-card status-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('xyz')}>
                <span className="status-label">XYZ Bullets Loaded</span>
                <span className="status-value" style={{ color: 'var(--accent-violet)' }}>
                  {parsedData.bulletPoints.length}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Ready for formula audits</span>
              </div>
            </div>

            {/* Detailed Info Grid */}
            <div className="dashboard-grid">
              {/* Profile Card */}
              <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                  Decompiled Metadata Profile
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.95rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Candidate:</span>
                    <span>{parsedData.name}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Primary Email:</span>
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{parsedData.email}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Contact Line:</span>
                    <span>{parsedData.phone}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>LinkedIn Profile:</span>
                    <span style={{ color: parsedData.linkedin !== 'Not Found' ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                      {parsedData.linkedin}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '16px' }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>GitHub Repo:</span>
                    <span style={{ color: parsedData.github !== 'Not Found' ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                      {parsedData.github}
                    </span>
                  </div>
                </div>
              </div>

              {/* Skills Tags index card */}
              <div className="glass-card">
                <h3 style={{ fontSize: '1.2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '16px' }}>
                  Scraped Technical Index ({parsedData.skills.length})
                </h3>
                
                <div className="skills-tags-flex">
                  {parsedData.skills.map((skill, index) => (
                    <span key={index} className="skill-tag" style={{ background: 'rgba(139, 92, 246, 0.05)', borderColor: 'rgba(139, 92, 246, 0.15)', color: '#c084fc' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Next Steps Prompt */}
            <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.05) 0%, rgba(6,182,212,0.05) 100%)', borderColor: 'var(--accent-violet-glow)', padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ maxWidth: '65%' }}>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>🚀 Continue Your Engineering Roadmap</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                  Next, head over to the **ATS Decompiler** tab to examine your layout formatting flags, or trigger the **Mock Interview** tab to test your STAR interviewing reflex based on your parsed skills!
                </p>
              </div>

              <button onClick={() => setActiveTab('ats')} className="btn btn-primary" style={{ padding: '10px 24px', fontSize: '0.85rem' }}>
                Decompiler Layout ➔
              </button>
            </div>
          </div>
        );
      case 'ats':
        return <AtsDecompiler parsedData={parsedData} />;
      case 'xyz':
        return <BulletOptimizer parsedData={parsedData} apiKey={apiKey} />;
      case 'alignment':
        return <MatchMatrix parsedData={parsedData} apiKey={apiKey} />;
      case 'interview':
        return <MockInterview parsedData={parsedData} apiKey={apiKey} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        apiKey={apiKey}
        setApiKey={setApiKey}
      />

      {/* Main Panel Content */}
      <main className="main-content">
        {renderTabContent()}
      </main>
    </div>
  );
}
