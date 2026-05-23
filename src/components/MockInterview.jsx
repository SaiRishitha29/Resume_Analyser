import React, { useState, useEffect, useRef } from 'react';
import { generateMockQuestions, evaluateInterviewResponse } from '../utils/localParser';
import { generateAIPromptQuestions, evaluateInterviewResponseWithAI } from '../utils/geminiService';

export default function MockInterview({ parsedData, apiKey }) {
  const [sessionActive, setSessionActive] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isProcessingResponse, setIsProcessingResponse] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const terminalWindowRef = useRef(null);

  useEffect(() => {
    if (terminalWindowRef.current) {
      terminalWindowRef.current.scrollTop = terminalWindowRef.current.scrollHeight;
    }
  }, [messages]);

  if (!parsedData) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">💬</div>
        <h3>No Ingested Resume Detected</h3>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '450px' }}>
          Please upload or paste your resume text in the Dashboard tab first to generate your custom interview queries.
        </p>
      </div>
    );
  }

  const startInterview = async () => {
    setIsProcessingResponse(true);
    setSessionActive(true);
    setCurrentQuestionIdx(0);
    setCurrentFeedback(null);

    let generatedQuestions = [];
    try {
      const aiQuestions = await generateAIPromptQuestions(parsedData.rawText, "", apiKey);
      if (aiQuestions && aiQuestions.length > 0) {
        generatedQuestions = aiQuestions;
      } else {
        generatedQuestions = generateMockQuestions(parsedData.skills);
      }
    } catch (e) {
      console.warn("Failed to generate AI questions, using local parser:", e);
      generatedQuestions = generateMockQuestions(parsedData.skills);
    }

    setQuestions(generatedQuestions);
    setIsProcessingResponse(false);

    // Initial greeting
    setMessages([
      {
        sender: 'ai',
        text: `Welcome to the ResuMorph Career Simulator. I've compiled your credentials and prepared 3 tailored questions to evaluate your experience. Let's start.\n\n[QUESTION 1 of 3]: ${generatedQuestions[0].question}`
      }
    ]);
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || isProcessingResponse) return;

    const userText = userInput;
    setUserInput('');

    // Append user response to terminal
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setIsProcessingResponse(true);

    try {
      // Evaluate current answer
      let evalData = await evaluateInterviewResponseWithAI(
        questions[currentQuestionIdx].question,
        userText,
        apiKey
      );

      if (!evalData) {
        evalData = evaluateInterviewResponse(userText);
      }

      setCurrentFeedback(evalData);

      // Advance question index or complete interview
      const nextIdx = currentQuestionIdx + 1;
      if (nextIdx < questions.length) {
        setTimeout(() => {
          setCurrentQuestionIdx(nextIdx);
          setMessages(prev => [
            ...prev,
            {
              sender: 'ai',
              text: `Acknowledged. I've updated your STAR scorecard on the right panel.\n\n[QUESTION ${nextIdx + 1} of 3]: ${questions[nextIdx].question}`
            }
          ]);
          setIsProcessingResponse(false);
        }, 1500);
      } else {
        setTimeout(() => {
          setMessages(prev => [
            ...prev,
            {
              sender: 'ai',
              text: "Fantastic. That concludes our structured roleplay session. Your compiled behavioral score indices are visible in your scorecard. Review the exact feedback blocks to optimize your response layouts."
            }
          ]);
          setIsProcessingResponse(false);
        }, 1500);
      }
    } catch (e) {
      console.error("Error evaluating answer:", e);
      setIsProcessingResponse(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Intro Header */}
      <div className="glass-card">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
          AI <span className="gradient-text">Mock Interview</span> Terminal
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
          Put your resume to the ultimate test. Our recruiter bot generates technical and behavioral questions tailored directly to your declared experiences and skills, evaluating your answers live using the **STAR Method** (Situation, Task, Action, Result).
        </p>
      </div>

      {!sessionActive ? (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 40px', gap: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '3.5rem' }}>💬</div>
          <h3>Initialize Recruiting Sandbox</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', fontSize: '0.9rem', lineHeight: '1.5' }}>
            We've parsed your skills and bullet points. Ready to run a 3-turn interactive interview roleplay? 
            Ensure you formulate your answers utilizing quantitative achievements for maximum scoring capabilities.
          </p>
          <button onClick={startInterview} className="btn btn-primary" style={{ padding: '12px 36px', fontSize: '1rem', marginTop: '8px' }}>
            Start Simulation
          </button>
        </div>
      ) : (
        <div className="decompiler-layout">
          {/* Left: Chat Terminal */}
          <div className="terminal-chat">
            <div className="terminal-header">
              <div className="terminal-title">
                <span className="terminal-blink-dot"></span>
                RECRUITMENT_SIMULATOR // ONLINE
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                TABS: {currentQuestionIdx + 1}/3
              </span>
            </div>

            <div className="terminal-window" ref={terminalWindowRef}>
              {messages.map((msg, i) => (
                <div key={i} className={`terminal-msg ${msg.sender}`}>
                  <span className="msg-sender">
                    {msg.sender === 'ai' ? 'Recruiter Bot' : 'Candidate'}
                  </span>
                  <div className="msg-bubble">
                    {msg.text.split('\n').map((para, k) => (
                      <p key={k} style={{ marginBottom: para ? '8px' : '0' }}>{para}</p>
                    ))}
                  </div>
                </div>
              ))}
              
              {isProcessingResponse && (
                <div className="terminal-msg ai">
                  <span className="msg-sender">Recruiter Bot</span>
                  <div className="msg-bubble" style={{ background: 'transparent', border: 'none', padding: '0 10px' }}>
                    <span className="terminal-blink-dot" style={{ display: 'inline-block' }}></span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: '12px' }}>AI Interviewer is analyzing response...</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSendResponse} className="terminal-input-bar">
              <input
                type="text"
                className="terminal-input"
                placeholder="Type your structured answer here (STAR model recommended)..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={isProcessingResponse || currentQuestionIdx >= questions.length && !isProcessingResponse}
              />
              <button 
                type="submit" 
                className="btn btn-accent" 
                style={{ padding: '0 24px', borderRadius: '4px' }}
                disabled={isProcessingResponse || !userInput.trim()}
              >
                Send
              </button>
            </form>
          </div>

          {/* Right: Live Recruiter's Grade Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Liverecruiter Feedback Card</h3>

            {currentFeedback ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
                {/* Score visuals */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.15)', padding: '16px 20px', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontWeight: '600', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    STAR RESPONSE GRADE
                  </span>
                  
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: currentFeedback.score >= 70 ? 'var(--accent-green)' : 'var(--accent-yellow)' }}>
                    {currentFeedback.score} / 100
                  </span>
                </div>

                {/* Submetrics list */}
                <div>
                  <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '0.05em' }}>
                    STAR Elements Breakdown
                  </h4>
                  
                  <div className="star-scores">
                    <div className="star-score-card" style={{ borderColor: currentFeedback.scores.s >= 7 ? 'rgba(16,185,129,0.15)' : 'var(--border-color)' }}>
                      <div className="star-score-title">Situation</div>
                      <div className="star-score-val" style={{ color: currentFeedback.scores.s >= 7 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                        {currentFeedback.scores.s}/10
                      </div>
                    </div>

                    <div className="star-score-card" style={{ borderColor: currentFeedback.scores.t >= 7 ? 'rgba(16,185,129,0.15)' : 'var(--border-color)' }}>
                      <div className="star-score-title">Task</div>
                      <div className="star-score-val" style={{ color: currentFeedback.scores.t >= 7 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                        {currentFeedback.scores.t}/10
                      </div>
                    </div>

                    <div className="star-score-card" style={{ borderColor: currentFeedback.scores.a >= 7 ? 'rgba(16,185,129,0.15)' : 'var(--border-color)' }}>
                      <div className="star-score-title">Action</div>
                      <div className="star-score-val" style={{ color: currentFeedback.scores.a >= 7 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                        {currentFeedback.scores.a}/10
                      </div>
                    </div>

                    <div className="star-score-card" style={{ borderColor: currentFeedback.scores.r >= 7 ? 'rgba(16,185,129,0.15)' : 'var(--border-color)' }}>
                      <div className="star-score-title">Result</div>
                      <div className="star-score-val" style={{ color: currentFeedback.scores.r >= 7 ? 'var(--accent-green)' : 'var(--accent-yellow)' }}>
                        {currentFeedback.scores.r}/10
                      </div>
                    </div>
                  </div>
                </div>

                {/* Text critique feedback */}
                <div style={{ flex: 1, padding: '16px', background: 'rgba(7, 8, 13, 0.4)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent-cyan)' }}>
                    Interviewer Critique Notes
                  </h4>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {currentFeedback.feedback}
                  </p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={startInterview} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '8px 16px' }}>
                    🔄 Restart Simulation
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '40px' }}>
                Answer the recruiter's current question in the terminal. Once submitted, our evaluation analyzer updates this pane with grades and improvements.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
