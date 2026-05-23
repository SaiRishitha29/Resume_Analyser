import React, { useState, useEffect } from 'react';
import { optimizeBulletWithAI } from '../utils/geminiService';

export default function BulletOptimizer({ parsedData, apiKey }) {
  const [selectedBullet, setSelectedBullet] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [activeBulletText, setActiveBulletText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Auto-select the first bullet from parsed resume if available
  useEffect(() => {
    if (parsedData && parsedData.bulletPoints && parsedData.bulletPoints.length > 0) {
      handleSelectBullet(parsedData.bulletPoints[0]);
    }
  }, [parsedData]);

  const handleSelectBullet = async (bulletText) => {
    setSelectedBullet(bulletText);
    setCustomInput('');
    await runOptimization(bulletText);
  };

  const handleCustomSubmit = async (e) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    setSelectedBullet('');
    await runOptimization(customInput);
  };

  const runOptimization = async (bulletText) => {
    setIsOptimizing(true);
    setActiveBulletText(bulletText);
    setCopiedIndex(null);

    try {
      const res = await optimizeBulletWithAI(bulletText, apiKey);
      setAnalysis(res);
    } catch (e) {
      console.error("Optimization failed:", e);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'var(--accent-green)';
    if (score >= 50) return 'var(--accent-yellow)';
    return 'var(--accent-red)';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Intro Card */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
          Google <span className="gradient-text">X-Y-Z Bullet Point</span> Optimizer
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
          Top tech companies look for bullets written with the X-Y-Z formula: 
          <strong> "Accomplished [X] as measured by [Y], by doing [Z]"</strong>. 
          Use this interactive suite to upgrade weak responsibilities into high-impact accomplishments.
        </p>
      </div>

      <div className="optimizer-layout">
        {/* Left Column: Bullet List & Custom Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Custom Input form */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Optimize Custom Bullet</h3>
            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                className="input"
                placeholder="e.g., Responsible for coding the front-end dashboard..."
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0 24px' }} disabled={isOptimizing}>
                Analyze
              </button>
            </form>
          </div>

          {/* Parsed Bullets List */}
          <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Extracted Bullet Points</h3>
            
            {parsedData && parsedData.bulletPoints && parsedData.bulletPoints.length > 0 ? (
              <div className="bullet-item-list">
                {parsedData.bulletPoints.map((bullet, idx) => (
                  <div
                    key={idx}
                    className={`bullet-item-card ${activeBulletText === bullet ? 'active' : ''}`}
                    onClick={() => handleSelectBullet(bullet)}
                  >
                    <div className="bullet-item-content">
                      • {bullet}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '40px 0' }}>
                No bullets detected. Paste resume text in the Dashboard to parse your bullets automatically, or input a custom bullet above.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: XYZ Audit Scoreboard */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Accomplishment Scorecard</h3>

          {isOptimizing ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px' }}>
              <div className="terminal-blink-dot" style={{ width: '16px', height: '16px', background: 'var(--accent-violet)' }}></div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Optimizing with Resume Intelligence Engine...</p>
            </div>
          ) : analysis ? (
            <div className="xyz-interactive-board">
              {/* Score visual */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '16px 20px', borderRadius: 'var(--radius-sm)' }}>
                <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  FORMULA SCORE
                </span>
                
                <span style={{ fontSize: '1.8rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: getScoreColor(analysis.score) }}>
                  {analysis.score} / 100
                </span>
              </div>

              {/* XYZ Pills */}
              <div className="xyz-pill-row">
                <div 
                  className="xyz-pill x-pill" 
                  style={{ opacity: analysis.hasX ? 1 : 0.45, textDecoration: analysis.hasX ? 'none' : 'line-through' }}
                >
                  {analysis.hasX ? '✓ Accomplishment (X)' : '✗ Missing Goal (X)'}
                </div>
                <div 
                  className="xyz-pill y-pill" 
                  style={{ opacity: analysis.hasY ? 1 : 0.45, textDecoration: analysis.hasY ? 'none' : 'line-through' }}
                >
                  {analysis.hasY ? '✓ Measurement (Y)' : '✗ Missing Metric (Y)'}
                </div>
                <div 
                  className="xyz-pill z-pill" 
                  style={{ opacity: analysis.hasZ ? 1 : 0.45, textDecoration: analysis.hasZ ? 'none' : 'line-through' }}
                >
                  {analysis.hasZ ? '✓ Action Verb (Z)' : '✗ Missing Action (Z)'}
                </div>
              </div>

              {/* Dynamic Breakdown */}
              <div className="xyz-breakdown-card">
                <div className="xyz-field">
                  <span className="xyz-tag" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5' }}>IMPACT</span>
                  <span className="xyz-text">{analysis.breakdown.x}</span>
                </div>
                <div className="xyz-field">
                  <span className="xyz-tag" style={{ background: 'rgba(6, 182, 212, 0.1)', color: '#67e8f9' }}>METRIC</span>
                  <span className="xyz-text">{analysis.breakdown.y}</span>
                </div>
                <div className="xyz-field">
                  <span className="xyz-tag" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#c084fc' }}>ACTION</span>
                  <span className="xyz-text">{analysis.breakdown.z}</span>
                </div>
              </div>

              {/* Suggestions Panel */}
              <div className="rewrite-suggestion-panel">
                <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                  High-Impact X-Y-Z Alternatives
                </h4>
                
                {analysis.suggestions.map((suggestion, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div className="suggestion-text">
                      • {suggestion}
                    </div>
                    <button 
                      onClick={() => handleCopy(suggestion, idx)} 
                      className={`btn ${copiedIndex === idx ? 'btn-accent' : 'btn-secondary'}`}
                      style={{ alignSelf: 'flex-end', fontSize: '0.75rem', padding: '6px 14px' }}
                    >
                      {copiedIndex === idx ? '✓ Copied!' : '📋 Copy Formula'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Select an extracted bullet or input a custom sentence above to calculate its scorecard.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
