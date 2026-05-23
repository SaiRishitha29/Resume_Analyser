/**
 * RESUMORPH AI ENGINE - GEMINI DEVELOPER API CONNECTOR
 * Client-Side Direct Fetch Integration for maximum privacy
 */

import { parseResumeLocal, evaluateXYZBullet, matchJobDescription } from './localParser';

const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

/**
 * Validates if the Gemini API Key is active
 * @param {string} apiKey 
 */
export async function validateApiKey(apiKey) {
  if (!apiKey) return false;
  try {
    const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello" }] }]
      })
    });
    return res.status === 200;
  } catch (e) {
    return false;
  }
}

/**
 * Deep AI Resume Parse and ATS scoring
 */
export async function analyzeResumeWithAI(resumeText, apiKey) {
  if (!apiKey) {
    return parseResumeLocal(resumeText);
  }

  const systemPrompt = `
  You are an expert ATS (Applicant Tracking System) decompiler and resume parser.
  Analyze the following resume text. Output your response as a strict, clean JSON object. 
  Do NOT include any markdown blocks (\`\`\`json) or extra text. Only return the JSON.
  
  JSON Schema:
  {
    "name": "Candidate's Full Name",
    "email": "primary email",
    "phone": "phone number",
    "linkedin": "linkedin url",
    "github": "github url",
    "sections": {
      "summary": true/false,
      "experience": true/false,
      "education": true/false,
      "skills": true/false,
      "projects": true/false
    },
    "skills": ["skill1", "skill2", ...],
    "bulletPoints": ["bullet point 1", "bullet point 2", ...],
    "flags": [
      {
        "type": "error" | "warning" | "success",
        "id": "unique-id",
        "title": "Short title describing the issue",
        "desc": "Actionable explanation of why it is an issue and how to resolve it for the ATS"
      }
    ]
  }

  Analyze structural flaws (like multiple columns, star-rating visual skill bars, complex graphics, tables, non-standard section titles, contact info in headers) and generate highly actionable "flags".
  Resume Content:
  ${resumeText}
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }]
      })
    });

    if (!response.ok) throw new Error("Gemini API error");
    const data = await response.json();
    const cleanJson = cleanGeminiJson(data.candidates[0].content.parts[0].text);
    return { ...cleanJson, rawText: resumeText };
  } catch (e) {
    console.error("AI parse failed, falling back to local engine:", e);
    return parseResumeLocal(resumeText);
  }
}

/**
 * Dynamic Bullet point optimization utilizing Google's X-Y-Z formula
 */
export async function optimizeBulletWithAI(bulletText, apiKey) {
  if (!apiKey) {
    return evaluateXYZBullet(bulletText);
  }

  const systemPrompt = `
  You are an elite career coach and resume engineer. Evaluate the following bullet point against Google's X-Y-Z formula:
  "Accomplished [X] as measured by [Y], by doing [Z]"
  
  Score it out of 100 based on completeness (must have strong action verbs, quantifiable metrics, and business outcome).
  
  Provide a strict JSON output matching this schema:
  {
    "score": 0 to 100,
    "hasX": true/false,
    "hasY": true/false,
    "hasZ": true/false,
    "breakdown": {
      "x": "Assessment of Accomplishment (X)",
      "y": "Assessment of Quantifiable Metric (Y)",
      "z": "Assessment of Action Verb (Z)"
    },
    "suggestions": [
      "Option 1: Complete drop-in high-impact rewrite following X-Y-Z",
      "Option 2: Alternative professional rewrite"
    ]
  }

  Bullet Point to optimize:
  "${bulletText}"
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }]
      })
    });

    if (!response.ok) throw new Error("Gemini API error");
    const data = await response.json();
    return cleanGeminiJson(data.candidates[0].content.parts[0].text);
  } catch (e) {
    console.error("AI Optimization failed, falling back to local engine:", e);
    return evaluateXYZBullet(bulletText);
  }
}

/**
 * Alignment matrix mapping gaps, matches, and strengths between Resume and Job Description
 */
export async function alignWithJobDescriptionWithAI(resumeText, jdText, apiKey, currentSkills = []) {
  if (!apiKey) {
    return matchJobDescription(currentSkills, jdText);
  }

  const systemPrompt = `
  Analyze the alignment between this resume and the target Job Description (JD).
  Identify:
  1. Matches (skills present in both the resume and the JD).
  2. Gaps (skills requested in the JD but missing or weak in the resume).
  3. Strengths (skills present in the resume that add great professional value but are not explicitly listed in the JD).
  
  Calculate a Match Score (0 to 100) representing semantic compatibility.
  
  Provide a strict JSON output matching this schema:
  {
    "score": 0 to 100,
    "matches": ["skill1", "skill2", ...],
    "gaps": ["skill1", "skill2", ...],
    "strengths": ["skill1", "skill2", ...]
  }

  Resume Content:
  ${resumeText}

  Job Description Content:
  ${jdText}
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }]
      })
    });

    if (!response.ok) throw new Error("Gemini API error");
    const data = await response.json();
    return cleanGeminiJson(data.candidates[0].content.parts[0].text);
  } catch (e) {
    console.error("AI Alignment failed, falling back to local engine:", e);
    return matchJobDescription(currentSkills, jdText);
  }
}

/**
 * Formulate customized Mock Interview questions
 */
export async function generateAIPromptQuestions(resumeText, jdText, apiKey) {
  const systemPrompt = `
  You are an expert technical recruiter. Based on this resume and target job description, generate 3 highly targeted interview questions (mix of technical and behavioral) designed to test the candidate's actual qualifications.
  
  Provide a strict JSON output matching this schema:
  [
    { "id": 1, "type": "behavioral", "question": "Question text..." },
    { "id": 2, "type": "technical", "question": "Question text..." },
    { "id": 3, "type": "behavioral" | "technical", "question": "Question text..." }
  ]

  Resume text:
  ${resumeText.slice(0, 3000)}

  Job Description text:
  ${jdText.slice(0, 3000)}
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }]
      })
    });

    if (!response.ok) throw new Error("Gemini API error");
    const data = await response.json();
    return cleanGeminiJson(data.candidates[0].content.parts[0].text);
  } catch (e) {
    console.error("Failed to generate AI questions, using local defaults.");
    return null;
  }
}

/**
 * Evaluate and grade an interview response using the STAR model
 */
export async function evaluateInterviewResponseWithAI(question, responseText, apiKey) {
  if (!apiKey) {
    // evaluate locally
    return null; 
  }

  const systemPrompt = `
  Evaluate the candidate's interview response to this question using the STAR (Situation, Task, Action, Result) method.
  
  Provide constructive feedback, score them out of 100, and evaluate each component of STAR on a scale of 1 to 10.
  
  Provide a strict JSON output matching this schema:
  {
    "score": 0 to 100,
    "feedback": "Detailed, highly actionable critique explaining structural strengths and improvements",
    "scores": {
      "s": 1 to 10,
      "t": 1 to 10,
      "a": 1 to 10,
      "r": 1 to 10
    }
  }

  Question asked:
  "${question}"

  Candidate's response:
  "${responseText}"
  `;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt }] }]
      })
    });

    if (!response.ok) throw new Error("Gemini API error");
    const data = await response.json();
    return cleanGeminiJson(data.candidates[0].content.parts[0].text);
  } catch (e) {
    console.error("AI STAR evaluation failed.");
    return null;
  }
}

/**
 * Clean and format JSON output returned from Gemini
 */
function cleanGeminiJson(rawText) {
  let cleaned = rawText.trim();
  
  // Strip standard markdown wrappers if the model generated them
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.warn("JSON parse failed, attempt sub-string extraction:", e);
    // Find absolute bounds of curly brackets
    const startIdx = cleaned.indexOf("{");
    const endIdx = cleaned.lastIndexOf("}");
    if (startIdx !== -1 && endIdx !== -1) {
      try {
        return JSON.parse(cleaned.substring(startIdx, endIdx + 1));
      } catch (e2) {
        // Find square brackets fallback (for lists)
        const startList = cleaned.indexOf("[");
        const endList = cleaned.lastIndexOf("]");
        if (startList !== -1 && endList !== -1) {
          return JSON.parse(cleaned.substring(startList, endList + 1));
        }
      }
    }
    throw new Error("Invalid json block in response");
  }
}
