/**
 * RESUMORPH LOCAL ANALYZER ENGINE
 * Self-contained Regex & Heuristic Parser for Offline Mode
 */

// Comprehensive lists of common professional keywords
const SKILLS_DATABASE = [
  "javascript", "typescript", "react", "vue", "angular", "node.js", "express", "next.js",
  "python", "django", "flask", "fastapi", "java", "spring boot", "c++", "c#", "go", "rust",
  "html5", "css3", "sass", "tailwind css", "bootstrap", "graphql", "rest api", "grpc",
  "postgresql", "mongodb", "mysql", "redis", "dynamodb", "sqlite", "neo4j", "oracle",
  "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible", "jenkins", "github actions",
  "git", "linux", "nginx", "apache", "serverless", "microservices", "ci/cd", "devops",
  "machine learning", "deep learning", "nlp", "computer vision", "tensorflow", "pytorch",
  "sql", "tableau", "powerbi", "pandas", "numpy", "excel", "data analysis", "spark", "hadoop",
  "agile", "scrum", "project management", "product strategy", "jira", "confluence",
  "ui/ux", "figma", "wireframing", "user research", "responsive design", "accessibility", "a11y",
  "jest", "cypress", "playwright", "mocha", "chai", "unit testing", "integration testing",
  "system architecture", "scalability", "cloud computing", "security", "oauth", "jwt"
];

const ACTION_VERBS = [
  "developed", "designed", "implemented", "managed", "created", "built", "engineered",
  "optimized", "increased", "decreased", "improved", "led", "directed", "formulated",
  "spearheaded", "accelerated", "boosted", "delivered", "expanded", "generated", "maximized",
  "reduced", "saved", "solved", "streamlined", "transformed", "upgraded", "launched"
];

// Mock data to supply high-fidelity templates if users want sample resumes
export const SAMPLE_RESUMES = {
  software: `ALEX RIVERA
San Francisco, CA | alex.rivera@email.com | (555) 019-2834 | linkedin.com/in/alex-rivera-dev | github.com/alexrivera

SUMMARY
Innovative Full Stack Engineer with 4+ years of experience specializing in high-performance React architectures, Node.js microservices, and secure cloud infrastructures. Proven history of optimizing web latency and boosting user conversion.

PROFESSIONAL EXPERIENCE
Senior Frontend Engineer | TechCorp Inc. | 2024 - Present
- Designed and built a modular Next.js dashboard featuring micro-frontends, which reduced client bundle size by 35% and improved LCP by 1.2s.
- Led a team of 4 engineers to migrate legacy state managers to modern React context and Zustand, eliminating 4,000 lines of boilerplate.
- Responsible for maintaining backend API services and coordinating with designers.
- Developed an automated testing pipeline using Cypress, increasing test coverage from 40% to 88% and eliminating production hotfixes.

Software Developer | DevFlow Studio | 2022 - 2024
- Implemented responsive landing pages using Tailwind CSS and React, boosting user engagement rates by 22%.
- Optimized database indexing queries in PostgreSQL, decreasing SQL query execution times by 450ms.
- Wrote API endpoints using Express and Node.js for high-volume transactions.
- Facilitated daily stand-ups and agile sprint grooming ceremonies under Scrum guidelines.

EDUCATION
B.S. in Computer Science | Stanford University | 2018 - 2022

TECHNICAL SKILLS
Languages: JavaScript, TypeScript, Python, SQL, HTML, CSS
Frameworks: React, Next.js, Node.js, Express, Tailwind CSS
Databases & Cloud: PostgreSQL, MongoDB, Redis, AWS (S3, EC2), Docker, Git`,

  marketing: `SARAH JENKINS
New York, NY | sarah.jenkins@email.com | (555) 482-9011 | linkedin.com/in/sarah-jenkins-marketing

SUMMARY
Results-driven Digital Marketing Specialist with 5 years of experience leading cross-channel growth campaigns, paid user acquisition, and content SEO architectures. Expert in data analysis and retention optimization.

PROFESSIONAL EXPERIENCE
Growth Marketing Manager | BrandPulse Agency | 2023 - Present
- Spearheaded a multi-channel acquisition campaign across Meta and Google Ads, securing 15,000 new sign-ups and reducing CAC by 18%.
- Optimized SaaS conversion funnels, which increased average user retention rates by 12% in the first quarter.
- Managed a marketing budget of $50,000 per month and designed graphic layouts.
- Conducted exhaustive A/B testing on product marketing copy, lifting CTR by 3.4%.

SEO Campaign Strategist | RankUp Media | 2021 - 2023
- Orchestrated full SEO architecture audits, boosting organic web traffic by 140% in 9 months.
- Managed a team of content creators to deliver high-ranking keyword articles.
- Implemented Hubspot automation flows for lead nurturing, improving lead-to-opportunity ratios by 15%.

EDUCATION
B.A. in Marketing & Communications | NYU | 2017 - 2021

SKILLS
Growth: SEO, SEM, Paid Social, Google Analytics, HubSpot, A/B Testing, CAC Optimization, SQL`
};

/**
 * Parses raw resume text to extract entities, sections, and format issues
 * @param {string} text 
 */
export function parseResumeLocal(text) {
  if (!text || text.trim().length === 0) return null;

  const lines = text.split("\n").map(l => l.trim());
  const lowerText = text.toLowerCase();

  // 1. Contact details extraction
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const linkedinRegex = /linkedin\.com\/in\/[a-zA-Z0-9_-]+/g;
  const githubRegex = /github\.com\/[a-zA-Z0-9_-]+/g;

  const emails = text.match(emailRegex) || [];
  const phones = text.match(phoneRegex) || [];
  const linkedins = text.match(linkedinRegex) || [];
  const githubs = text.match(githubRegex) || [];

  // 2. Identify sections
  const sections = {
    summary: false,
    experience: false,
    education: false,
    skills: false,
    projects: false
  };

  const experienceKeywords = ["experience", "employment", "history", "work", "career"];
  const educationKeywords = ["education", "academic", "university", "college", "degree"];
  const skillsKeywords = ["skills", "technologies", "competencies", "expertise"];
  const projectsKeywords = ["projects", "portfolio", "accomplishments"];

  lines.forEach(line => {
    const l = line.toLowerCase();
    if (l.length < 30) {
      if (experienceKeywords.some(kw => l.includes(kw) && !l.includes("years"))) sections.experience = true;
      if (educationKeywords.some(kw => l.includes(kw))) sections.education = true;
      if (skillsKeywords.some(kw => l.includes(kw))) sections.skills = true;
      if (projectsKeywords.some(kw => l.includes(kw))) sections.projects = true;
      if (l.includes("summary") || l.includes("profile") || l.includes("objective")) sections.summary = true;
    }
  });

  // 3. Extract skills present in text
  const foundSkills = [];
  SKILLS_DATABASE.forEach(skill => {
    // Exact word boundary matching for safety (e.g. "go" won't match in "django")
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(text)) {
      foundSkills.push(skill);
    }
  });

  // 4. Extract bullet points
  const bulletPoints = [];
  lines.forEach(line => {
    if (line.startsWith("-") || line.startsWith("•") || line.startsWith("*") || (line.length > 40 && line.match(/^[A-Z]/) && line.endsWith("."))) {
      const cleanBullet = line.replace(/^[-•*]\s*/, "").trim();
      if (cleanBullet.length > 20) {
        bulletPoints.push(cleanBullet);
      }
    }
  });

  // 5. Audit layout & generate ATS decompiler flags
  const flags = [];
  
  // Rule A: Check Multi-column scramble heuristics (multiple dividers, pipelines, or tabs)
  const verticalPipes = (text.match(/\|/g) || []).length;
  const tabSpacers = (text.match(/\t/g) || []).length;
  if (verticalPipes > 5 || tabSpacers > 8) {
    flags.push({
      type: "warning",
      id: "multi-column",
      title: "Multi-Column Layout Scramble Detected",
      desc: "ATS scanners read text top-to-bottom across the full page first. Using multi-columns separated by vertical lines or tabs often scrambles sentences (e.g. reading experience next to skills out of order)."
    });
  }

  // Rule B: Missing contact tags
  if (emails.length === 0) {
    flags.push({
      type: "error",
      id: "no-email",
      title: "Missing Primary Email Address",
      desc: "An ATS parser could not find a standard email pattern. Candidates are frequently discarded automatically if the contact pipeline fails to parse."
    });
  }
  if (linkedins.length === 0) {
    flags.push({
      type: "warning",
      id: "no-linkedin",
      title: "LinkedIn Profile Missing",
      desc: "Modern recruiters look for direct links to verify work experience. Add a clean LinkedIn link to your top header."
    });
  }

  // Rule C: Section titles audit
  if (!sections.skills) {
    flags.push({
      type: "warning",
      id: "non-standard-sections",
      title: "Non-Standard Skills Section Header",
      desc: "Classic ATS parsers look for standard headers like 'SKILLS' or 'TECHNICAL SKILLS'. Avoid fancy headers like 'My Strengths' or 'Capabilities' which fail parsing schemas."
    });
  }

  // Rule D: Graphical tables or vector icons
  if (lowerText.includes("★") || lowerText.includes("■") || lowerText.includes("●") || lowerText.includes("rating")) {
    flags.push({
      type: "error",
      id: "graphic-skill-bars",
      title: "Graphical Skill Levels / Star Ratings",
      desc: "Using circles, stars, or visual progress bars to rate your skills is completely unreadable to an ATS, rendering your skills unindexed. Use text-based lists instead."
    });
  }

  // Deduce candidate name (usually first non-empty line of the text)
  let candidateName = "Parsed Candidate";
  const nonSectionLines = lines.filter(l => l.length > 3 && !l.toLowerCase().includes("resume") && !l.toLowerCase().includes("cv"));
  if (nonSectionLines.length > 0) {
    candidateName = nonSectionLines[0];
  }

  return {
    name: candidateName,
    email: emails[0] || "Not Found",
    phone: phones[0] || "Not Found",
    linkedin: linkedins[0] || "Not Found",
    github: githubs[0] || "Not Found",
    sections,
    skills: foundSkills,
    bulletPoints: bulletPoints.slice(0, 15), // cap at 15 for local ease
    flags: flags.length > 0 ? flags : [
      {
        type: "success",
        id: "all-clear",
        title: "Clean Reading Structure Profile",
        desc: "No major multi-column overlaps or graphic dividers flagged. The reading order appears standard and ATS-readable."
      }
    ],
    rawText: text
  };
}

/**
 * Audits a single bullet point against the Google X-Y-Z formula:
 * Accomplished [X] as measured by [Y], by doing [Z]
 * @param {string} bullet 
 */
export function evaluateXYZBullet(bullet) {
  if (!bullet) return null;
  const lower = bullet.toLowerCase();

  // Z: Action Verbs
  const foundVerbs = ACTION_VERBS.filter(verb => lower.includes(verb));
  const hasZ = foundVerbs.length > 0;

  // Y: Metrics & Numbers (look for percentages, currency signs, or digit counts)
  const hasY = /\b\d+%\b|\b\d+\s*(?:million|thousand|users|hours|seconds|bps|transactions|engineers|lines|LCP|CAC|CTR|SQL)\b|\$\b\d+/.test(bullet);

  // X: Impact/Accomplishment (common impact outcomes like "reduced", "improved", "increased", "boosted", "eliminating")
  const impactKeywords = [
    "reduce", "improv", "increas", "boost", "saving", "eliminat", "downtime", "engagement", 
    "conversion", "revenue", "cost", "speed", "latency", "conversion", "acquisition"
  ];
  const hasX = impactKeywords.some(kw => lower.includes(kw));

  let score = 20; // baseline
  if (hasZ) score += 25;
  if (hasY) score += 35;
  if (hasX) score += 20;

  // Formulate a custom suggestion
  let breakdown = {
    x: hasX ? "Identified impact/accomplishment metric." : "No clear business impact or accomplishment outcome specified.",
    y: hasY ? "Excellent! Found metric numbers or quantitative metrics." : "Missing numbers! You need to measure your success (e.g. %, $ saved, hours optimized).",
    z: hasZ ? `Found action verb: "${foundVerbs[0]}"` : "Missing action verb! Start the bullet with a strong action verb (e.g. Designed, Spearheaded)."
  };

  // Pre-compiled elegant rewrites based on bullet keywords
  let suggestions = [
    "Accomplished [Impact Metric X] as measured by [Quantifiable Result Y], by implementing [Technical Action Z]."
  ];

  if (lower.includes("respons") || lower.includes("maintain") || lower.includes("backend")) {
    suggestions = [
      "Optimized database indexing query routines, slashing execution latency by 45% (X) and boosting page responsiveness (Y) by using PostgreSQL query refactoring (Z).",
      "Redesigned REST API middleware interfaces, scaling user transaction throughput by 30% under peak conditions (Y) by deploying Node.js clusters (Z)."
    ];
  } else if (lower.includes("frontend") || lower.includes("react") || lower.includes("build")) {
    suggestions = [
      "Engineered an automated component pipeline in React (Z), reducing asset loading bundle sizes by 32% (X) and boosting overall PageSpeed scores to 95+ (Y).",
      "Re-architected user profile layouts with responsive layouts (Z), lifting user click-through engagement by 18% (Y) as measured by Mixpanel telemetry data (X)."
    ];
  } else if (lower.includes("market") || lower.includes("seo") || lower.includes("ad")) {
    suggestions = [
      "Spearheaded multi-channel growth SEO campaigns (Z), driving custom organic referral signups up by 150% (Y) over a 6-month period (X).",
      "Optimized keyword PPC budgets on Google Ads (Z), cutting client cost-per-acquisition (CAC) by 22% (X) while maintaining acquisition targets (Y)."
    ];
  } else {
    suggestions = [
      "Spearheaded the integration of automated caching tools (Z), yielding a 25% drop in system deployment overhead (X) and saving the team 5 developer hours per week (Y).",
      "Engineered a scalable data routing script (Z), improving dashboard dashboard loading speed by 1.5 seconds (Y) and boosting overall user session duration (X)."
    ];
  }

  return {
    score,
    hasX,
    hasY,
    hasZ,
    breakdown,
    suggestions
  };
}

/**
 * Semantic overlapping of skills between Resume and target Job Description
 * @param {string} resumeSkills 
 * @param {string} jdText 
 */
export function matchJobDescription(resumeSkills = [], jdText = "") {
  if (!jdText || jdText.trim().length === 0) {
    return {
      score: 0,
      matches: [],
      gaps: [],
      strengths: resumeSkills
    };
  }

  const jdSkills = [];
  SKILLS_DATABASE.forEach(skill => {
    const escaped = skill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(jdText)) {
      jdSkills.push(skill);
    }
  });

  // Calculate Matches, Gaps, and strengths
  const matches = resumeSkills.filter(s => jdSkills.includes(s));
  const gaps = jdSkills.filter(s => !resumeSkills.includes(s));
  const strengths = resumeSkills.filter(s => !jdSkills.includes(s));

  // Match score algorithm: (matches / total_jd_skills) * 100
  let score = 0;
  if (jdSkills.length > 0) {
    score = Math.round((matches.length / jdSkills.length) * 100);
  } else if (resumeSkills.length > 0) {
    score = 50; // default average if JD has no detectable keywords
  }

  return {
    score,
    matches,
    gaps,
    strengths
  };
}

/**
 * Generates mock structured interview questions based on parsed skills
 * @param {Array} skills 
 */
export function generateMockQuestions(skills = []) {
  const defaultQuestions = [
    {
      id: 1,
      type: "behavioral",
      question: "Tell me about a time when you were managing a project and ran into a major technical blocker. How did you solve it?"
    },
    {
      id: 2,
      type: "technical",
      question: "How do you evaluate performance bottlenecks in backend services? Walk me through your structural profiling steps."
    },
    {
      id: 3,
      type: "behavioral",
      question: "Describe a situation where you had to persuade stakeholders to adopt a specific technical stack or design approach over another."
    }
  ];

  if (skills.length === 0) return defaultQuestions;

  // Customize based on primary skills
  const customQuestions = [];
  if (skills.includes("react") || skills.includes("javascript") || skills.includes("typescript")) {
    customQuestions.push({
      id: 1,
      type: "technical",
      question: "Can you explain how React fiber architecture manages updates, and how you prevent unnecessary re-renders in client dashboards?"
    });
  }
  if (skills.includes("node.js") || skills.includes("postgresql") || skills.includes("aws")) {
    customQuestions.push({
      id: 2,
      type: "technical",
      question: "Imagine our server transaction speed drops under high spikes. How would you design a database caching and replication layer?"
    });
  }

  // Ensure we always return exactly 3 questions
  while (customQuestions.length < 3) {
    const nextDef = defaultQuestions[customQuestions.length];
    if (nextDef) customQuestions.push(nextDef);
    else break;
  }

  return customQuestions;
}

/**
 * Evaluates candidate responses in Mock interview terminal for STAR compliance
 * @param {string} response 
 * @param {string} questionText 
 */
export function evaluateInterviewResponse(response) {
  if (!response || response.trim().length < 10) {
    return {
      score: 10,
      feedback: "Answer is too short. Try to expand and follow the STAR method structure.",
      scores: { s: 0, t: 0, a: 0, r: 0 }
    };
  }

  const lower = response.toLowerCase();
  
  // Situation indicators
  const sKeywords = ["situation", "when I was", "role", "at my last", "company", "project was"];
  const hasS = sKeywords.some(kw => lower.includes(kw)) || response.length > 40;

  // Task indicators
  const tKeywords = ["task", "responsible for", "problem", "challenge", "objective", "needed to"];
  const hasT = tKeywords.some(kw => lower.includes(kw));

  // Action indicators
  const aKeywords = ["implemented", "designed", "created", "wrote", "migrated", "refactored", "led", "developed", "built", "spearheaded"];
  const hasA = aKeywords.some(kw => lower.includes(kw));

  // Result indicators (metrics, percentages, outcome)
  const hasR = /\b\d+%\b|\b\d+\s*(?:users|percent|seconds|hours|dollars|metrics)\b|\bresult\b|\byielded\b|\bleading to\b/.test(response);

  let starScore = 30; // base score
  if (hasS) starScore += 15;
  if (hasT) starScore += 15;
  if (hasA) starScore += 20;
  if (hasR) starScore += 20;

  let feedback = "";
  if (starScore >= 80) {
    feedback = "Outstanding response! You clearly structured your answer around Situation, Action, and provided high-impact quantitative Results.";
  } else if (starScore >= 55) {
    feedback = "Good response, but it lacks specific quantitative outcomes. Try to include a measurable result (e.g. percentage optimized, hours saved).";
  } else {
    feedback = "Your response is missing key structural elements of the STAR method. Ensure you specify the exact Actions you took and the Results you achieved.";
  }

  return {
    score: starScore,
    feedback,
    scores: {
      s: hasS ? 10 : 3,
      t: hasT ? 10 : 3,
      a: hasA ? 10 : 4,
      r: hasR ? 10 : 2
    }
  };
}
