import React, { useState } from 'react';
import { SAMPLE_RESUMES } from '../utils/localParser';
import { analyzeResumeWithAI } from '../utils/geminiService';

export default function ResumeUploader({ onAnalysisComplete, onSetRawText, isParsing, setIsParsing, apiKey }) {
  const [pastedText, setPastedText] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    const fileType = file.name.split('.').pop().toLowerCase();
    if (!['txt', 'md', 'json'].includes(fileType)) {
      alert("Please upload a standard text-based file (.txt, .md, or .json). For PDFs, copy the text and use the pasting pane below for perfect parsing accuracy.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      setPastedText(text);
    };
    reader.readAsText(file);
  };

  const loadSample = (type) => {
    const sample = SAMPLE_RESUMES[type];
    if (sample) {
      setPastedText(sample);
    }
  };

  const handleSubmit = async () => {
    if (!pastedText.trim()) {
      alert("Please enter or upload your resume text first!");
      return;
    }
    
    setIsParsing(true);
    onSetRawText(pastedText);

    try {
      const parsedData = await analyzeResumeWithAI(pastedText, apiKey);
      onAnalysisComplete(parsedData);
    } catch (e) {
      console.error("Parsing execution error:", e);
      alert("An error occurred while parsing your resume.");
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="glass-card" style={{ padding: '32px' }}>
      <h2 style={{ marginBottom: '24px', fontSize: '1.6rem' }}>
        Ingest Your <span className="gradient-text">Resume Structure</span>
      </h2>
      
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.95rem', lineHeight: '1.6' }}>
        To begin, drag your resume text file below, or paste the plain text directly from your document. Paste formats retain all structural layout coordinates for our compiler.
      </p>

      <div className="uploader-container">
        {/* Drag & Drop File Zone */}
        <div 
          className={`upload-zone ${dragActive ? 'active' : ''}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          style={{ height: '320px', justifyContent: 'center' }}
        >
          <div className="upload-icon">📂</div>
          <p style={{ fontWeight: '600', fontSize: '1rem', marginTop: '8px' }}>
            Drag & Drop Text Resume File
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            Supports .txt, .md, and .json files
          </p>
          
          <div style={{ marginTop: '16px' }}>
            <label htmlFor="file-upload" className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '8px 16px', display: 'inline-flex' }}>
              Browse Files
            </label>
            <input 
              id="file-upload" 
              type="file" 
              accept=".txt,.md,.json" 
              onChange={handleFileChange} 
              style={{ display: 'none' }} 
            />
          </div>
        </div>

        {/* Text Area Pasting Zone */}
        <div className="pasting-zone">
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Paste Resume Plain-Text</label>
              <div className="sample-templates">
                <button onClick={() => loadSample('software')} className="sample-btn">Sample Developer</button>
                <button onClick={() => loadSample('marketing')} className="sample-btn">Sample Marketer</button>
              </div>
            </div>
            <textarea
              className="textarea"
              placeholder="Paste the full copied text of your resume here..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              style={{ height: '245px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
            />
          </div>
        </div>
      </div>

      <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'flex-end' }}>
        <button 
          onClick={handleSubmit} 
          className="btn btn-primary"
          style={{ padding: '14px 36px', fontSize: '1rem', minWidth: '220px' }}
          disabled={isParsing}
        >
          {isParsing ? (
            <>
              <span className="terminal-blink-dot" style={{ display: 'inline-block', marginRight: '8px' }}></span>
              Compiling Document...
            </>
          ) : 'Decompile & Analyze'}
        </button>
      </div>
    </div>
  );
}
