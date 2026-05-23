import React, { useState } from 'react';
import { alignWithJobDescriptionWithAI } from '../utils/geminiService';

const SAMPLE_JDS = {
  software: `Frontend Developer
We are looking for a Senior Frontend Developer specializing in React, Next.js, and TypeScript. 
You will build high-performance user dashboards and handle system architecture optimizations.

Qualifications:
- 3+ years experience with React, JavaScript, and TypeScript
- Experience with state management (Zustand, Redux)
- Familiarity with Tailwind CSS and responsive design
- Exposure to Cypress or Jest for unit testing and CI/CD pipelines
- Experience with backend Node.js microservices and PostgreSQL is a plus.`,

  marketing: `Growth Marketing Specialist
We are seeking a Growth Marketing Manager to oversee multi-channel customer acquisition campaigns. 
You will own SEO strategy, Google Analytics insights, paid advertising budgets, and lead nurturing automation flows.

Key Requirements:
- Expert knowledge of Google Ads, HubSpot, and SEM campaigns
- Strong history auditing SEO structure and keyword analytics
- Experienced in conversion funnel optimization and CAC tracking
- Excellent visual wireframing or copy layout skills`
};

export default function MatchMatrix({ parsedData, apiKey }) {
  const [jdText, setJdText] = useState('');
  const [isAligning, setIsAligning] = useState(false);
  const [alignmentData, setAlignmentData] = useState(null);

  if (!parsedData) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🧩</div>
        <h3>No Ingested Resume Detected</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '450px' }}>
          Please upload or paste your resume text in the Dashboard tab first to map alignments.
        </p>
      </div>
    );
  }

  const loadSampleJd = (type) => {
    const jd = SAMPLE_JDS[type];
    if (jd) {
      setJdText(jd);
    }
  };

  const handleMatch = async () => {
    if (!jdText.trim()) {
      alert("Please paste a target Job Description first!");
      return;
    }

    setIsAligning(true);
    
    try {
      const data = await alignWithJobDescriptionWithAI(
        parsedData.rawText, 
        jdText, 
        apiKey,
        parsedData.skills
      );
      setAlignmentData(data);
    } catch (e) {
      console.error("Alignment calculation failed:", e);
    } finally {
      setIsAligning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Intro Header */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
          Job Description <span className="gradient-text">Alignment Matrix</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
          Paste a target job description below to run semantic comparison algorithms. 
          We'll map exact keyword overlaps, highlight critical skills missing from your resume, and outline your bonus credentials.
        </p>
      </div>

      {/* Main Alignment Layout */}
      <div className="matrix-layout">
        {/* Left: Input Zone */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label>Paste Target Job Description (JD)</label>
            <div className="sample-templates">
              <button onClick={() => loadSampleJd('software')} className="sample-btn">Developer Role</button>
              <button onClick={() => loadSampleJd('marketing')} className="sample-btn">Marketing Role</button>
            </div>
          </div>

          <textarea
            className="textarea"
            placeholder="Paste target job descriptions, qualifications, or requirements lists..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            style={{ flex: 1, minHeight: '280px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
          />

          <button 
            onClick={handleMatch} 
            className="btn btn-primary" 
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
            disabled={isAligning}
          >
            {isAligning ? 'Running Matrix Analysis...' : '🧩 Calculate Compatibility Matrix'}
          </button>
        </div>

        {/* Right: Score and Tag Clouds */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Alignment Compatibility Matrix</h3>

          {isAligning ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', minHeight: '300px' }}>
              <div className="terminal-blink-dot" style={{ width: '16px', height: '16px', background: 'var(--accent-cyan)' }}></div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Comparing semantic vectors and tags...</p>
            </div>
          ) : alignmentData ? (
            <div className="matrix-grid-visual">
              {/* Circular Chart */}
              <div className="score-circular-container">
                <div 
                  className="circular-progress" 
                  style={{ '--progress-val': alignmentData.score }}
                >
                  <span className="progress-value">{alignmentData.score}%</span>
                </div>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                  SEMANTIC MATRIX MATCH
                </span>
              </div>

              {/* Keyword grids */}
              <div className="skills-overlap-matrix">
                {/* Matches Cloud */}
                <div className="skills-list-container">
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-green)', fontWeight: '700' }}>
                    ✓ MATCHING SKILLS ({alignmentData.matches.length})
                  </h4>
                  <div className="skills-tags-flex">
                    {alignmentData.matches.length > 0 ? (
                      alignmentData.matches.map((m, i) => (
                        <span key={i} className="skill-tag match">{m}</span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>No direct overlapping matches found.</span>
                    )}
                  </div>
                </div>

                {/* Gaps Cloud */}
                <div className="skills-list-container">
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-red)', fontWeight: '700' }}>
                    ✗ CRITICAL GAPS ({alignmentData.gaps.length})
                  </h4>
                  <div className="skills-tags-flex">
                    {alignmentData.gaps.length > 0 ? (
                      alignmentData.gaps.map((g, i) => (
                        <span key={i} className="skill-tag gap">{g}</span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Perfect keyword alignment! No gaps.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Strengths / Dividends Cloud */}
              <div className="skills-list-container" style={{ minHeight: 'auto' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-violet)', fontWeight: '700' }}>
                  ★ EXTRA DIVIDENDS ({alignmentData.strengths.length})
                </h4>
                <div className="skills-tags-flex">
                  {alignmentData.strengths.length > 0 ? (
                    alignmentData.strengths.map((s, i) => (
                      <span key={i} className="skill-tag" style={{ borderColor: 'rgba(139, 92, 246, 0.2)', color: '#d8b4fe' }}>{s}</span>
                    ))
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>No extra credentials found.</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: '300px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Paste a target job description and run the matrix calculation to see overlap analytics.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
