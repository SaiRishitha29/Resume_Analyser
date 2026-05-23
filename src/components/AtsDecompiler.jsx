import React from 'react';

export default function AtsDecompiler({ parsedData }) {
  if (!parsedData) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔍</div>
        <h3>No Ingested Data Detected</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '450px' }}>
          Please upload or paste your resume text in the Dashboard tab first to activate the Layout Decompiler.
        </p>
      </div>
    );
  }

  const { name, email, phone, linkedin, github, flags, rawText } = parsedData;

  // Calculate parsing compatibility index
  const errorsCount = flags.filter(f => f.type === 'error').length;
  const warningsCount = flags.filter(f => f.type === 'warning').length;
  const baseScore = 100 - (errorsCount * 25) - (warningsCount * 12);
  const healthScore = Math.max(10, Math.min(100, baseScore));

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent-green)';
    if (score >= 50) return 'var(--accent-yellow)';
    return 'var(--accent-red)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Parsing Health Header Card */}
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
            ATS <span className="gradient-text">Layout Auditor</span> & Decompiler
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            We've stripped formatting, style sheets, and tables to show you exactly what database parsers extract.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>PARSING COMPATIBILITY</div>
            <div style={{ fontSize: '2rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: getScoreColor(healthScore) }}>
              {healthScore}%
            </div>
          </div>
          
          <div style={{ height: '40px', width: '1px', background: 'var(--border-color)' }}></div>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <span className="badge badge-error">{errorsCount} Errors</span>
            <span className="badge badge-warning">{warningsCount} Warnings</span>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="decompiler-layout">
        {/* Left Hand: Raw Parser Terminal */}
        <div className="glass-card" style={{ padding: '0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="terminal-blink-dot" style={{ background: 'var(--accent-cyan)' }}></span>
              Raw Extracted Stream (Machine Vision)
            </h3>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              COMPILER v1.2 // TEXT_ONLY
            </span>
          </div>

          <div className="raw-text-viewer">
            <div className="decompiler-overlay">EXTRACTED_PLAIN_TEXT</div>
            <pre style={{ margin: '0', whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>
              {rawText}
            </pre>
          </div>
          
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.1)' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '24px' }}>
              <span><strong>Name:</strong> {name}</span>
              <span><strong>Email:</strong> {email}</span>
              <span><strong>Phone:</strong> {phone}</span>
              <span><strong>LinkedIn:</strong> {linkedin !== 'Not Found' ? 'Found' : 'Missing'}</span>
            </p>
          </div>
        </div>

        {/* Right Hand: Structural Audit Logs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card">
            <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>
              Formatting Vulnerability List
            </h3>
            
            <div className="decompiler-flags-list">
              {flags.map((flag, idx) => (
                <div 
                  key={flag.id || idx} 
                  className={`flag-card ${flag.type === 'warning' ? 'flag-warning' : flag.type === 'success' ? 'flag-success' : ''}`}
                  style={{ borderLeftColor: flag.type === 'success' ? 'var(--accent-green)' : flag.type === 'warning' ? 'var(--accent-yellow)' : 'var(--accent-red)' }}
                >
                  <div className="flag-header">
                    <span className="flag-title">{flag.title}</span>
                    <span className={`badge ${flag.type === 'error' ? 'badge-error' : flag.type === 'warning' ? 'badge-warning' : 'badge-success'}`}>
                      {flag.type}
                    </span>
                  </div>
                  <p className="flag-desc">
                    {flag.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines info card */}
          <div className="glass-card" style={{ background: 'rgba(139, 92, 246, 0.03)', borderColor: 'rgba(139, 92, 246, 0.15)' }}>
            <h4 style={{ marginBottom: '8px', fontSize: '0.95rem', color: 'var(--accent-violet)' }}>
              💡 Pro Tip: Standardizing Your Layout
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              To ensure 100% reading accuracy across older applicant tracking systems, always export your resumes in a clean, single-column document outline. Avoid putting contact details inside absolute header components or text-in-image headers, as standard document decoders typically skip these elements entirely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
