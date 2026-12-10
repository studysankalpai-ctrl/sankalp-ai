/**
 * SANKALP AI • Resume Studio Mentor & ATS Audit Controller
 * Stateless BYOK AI assistance (zero personal resume data stored on server):
 * 1. Parse / Upgrade rough notes or uploaded PDF/DOCX text into clean resume JSON
 * 2. Section-level Career Mentor (what to write, what NOT to write, AI rewrite)
 * 3. Deep ATS Mistake Tracker & JD keyword match analysis
 */

const { chatCompletion } = require('../services/groqService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

const parseAiJson = (raw, fallback = null) => {
  if (!raw || typeof raw !== 'string') return fallback;
  let text = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();

  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(text.substring(firstBrace, lastBrace + 1));
    } catch (_) {}
  }

  try {
    return JSON.parse(text);
  } catch (_) {}

  // Minimal truncated-JSON closer fallback
  if (firstBrace !== -1) {
    let repaired = text.substring(firstBrace).replace(/[,:\s]+$/, '');
    const quotes = repaired.match(/(?<!\\)"/g);
    if (quotes && quotes.length % 2 !== 0) repaired += '"';
    let openBraces = 0;
    let openBrackets = 0;
    let inString = false;
    for (let i = 0; i < repaired.length; i++) {
      const ch = repaired[i];
      if (ch === '"' && (i === 0 || repaired[i - 1] !== '\\')) inString = !inString;
      else if (!inString) {
        if (ch === '{') openBraces++;
        else if (ch === '}') openBraces = Math.max(0, openBraces - 1);
        else if (ch === '[') openBrackets++;
        else if (ch === ']') openBrackets = Math.max(0, openBrackets - 1);
      }
    }
    while (openBrackets-- > 0) repaired += ']';
    while (openBraces-- > 0) repaired += '}';
    try {
      return JSON.parse(repaired);
    } catch (_) {}
  }
  return fallback;
};

const resolveApiKey = (req) => {
  const key = req.body?.apiKey || process.env.GROQ_API_KEY || '';
  return typeof key === 'string' && key.trim().startsWith('gsk_') ? key.trim() : '';
};

const runJsonPrompt = async ({ apiKey, model, systemPrompt, userPrompt, maxTokens = 2600, temperature = 0.35 }) => {
  const completion = await chatCompletion({
    apiKey,
    model: model || 'openai/gpt-oss-120b',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature,
    max_tokens: maxTokens,
  });
  return parseAiJson(completion?.content, null);
};

/**
 * POST /api/ai/resume/parse-upgrade
 * Converts uploaded PDF/DOCX text or rough student notes into structured ATS resume JSON.
 */
const parseAndUpgradeResume = async (req, res, next) => {
  try {
    const apiKey = resolveApiKey(req);
    if (!apiKey) {
      return errorResponse(res, 'Connect your Groq API key in Settings to use AI Resume generation.', 401);
    }

    const {
      model,
      rawText = '',
      profession = 'Software & Tech',
      targetRole = 'Software Developer',
      experienceLevel = 'fresher',
    } = req.body || {};

    if (!rawText || String(rawText).trim().length < 20) {
      return errorResponse(res, 'Please provide rough details or upload a resume with readable text.', 400);
    }

    const systemPrompt = `You are a Principal Technical Recruiter & Certified ATS Resume Architect.
Convert the candidate's raw resume text or rough notes into crisp, ATS-compliant structured JSON for the role "${targetRole}" (${profession}, ${experienceLevel}).
Rules:
- Preserve truthful facts (names, degrees, companies, tools). Never fabricate fake employers, fake degrees, or fake percentage metrics if none were implied — use clean impact phrasing instead (or "[Add metric e.g. 25%]" where helpful).
- Rewrite weak phrases ("responsible for", "worked on") into strong action-verb bullets.
- Group skills into logical clean categories for that exact profession.
- Return STRICT valid JSON only matching this exact schema:
{
  "contact": {
    "fullName": "",
    "headline": "",
    "email": "",
    "phone": "",
    "location": "",
    "linkedin": "",
    "github": "",
    "portfolio": ""
  },
  "summary": "2-3 punchy lines tailored to the target role",
  "skills": [
    { "category": "Category Name", "items": "Skill 1, Skill 2, Skill 3" }
  ],
  "experience": [
    { "role": "", "organization": "", "duration": "", "location": "", "bullets": ["Action verb bullet 1", "Bullet 2"] }
  ],
  "projects": [
    { "title": "", "techStack": "", "link": "", "bullets": ["Impact bullet 1", "Bullet 2"] }
  ],
  "education": [
    { "degree": "", "institution": "", "year": "", "score": "" }
  ],
  "certifications": ["Cert 1"],
  "achievements": ["Achievement 1"]
}`;

    const parsed = await runJsonPrompt({
      apiKey,
      model,
      systemPrompt,
      userPrompt: `CANDIDATE INPUT:\n${String(rawText).slice(0, 12000)}`,
      maxTokens: 3200,
    });

    if (!parsed || typeof parsed !== 'object') {
      return errorResponse(res, 'AI could not structure this resume clearly. Please try again.', 502);
    }

    return successResponse(res, parsed, 'Resume structured and upgraded for ATS');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/resume/mentor-assist
 * Section-specific professional mentor: exact What To Write / What NOT To Write + AI rewrite.
 */
const mentorResumeSection = async (req, res, next) => {
  try {
    const apiKey = resolveApiKey(req);
    if (!apiKey) {
      return errorResponse(res, 'Connect your Groq API key in Settings to use AI Resume Mentor.', 401);
    }

    const {
      model,
      section = 'summary',
      profession = 'CS / IT & Software',
      targetRole = 'Software Developer',
      experienceLevel = 'fresher',
      targetJd = '',
      currentSectionData = null,
      userNotes = '',
    } = req.body || {};

    const systemPrompt = `You are a blunt, supportive Senior Hiring Manager & ATS Mentor coaching a ${experienceLevel} candidate targeting "${targetRole}" in "${profession}".
Focus ONLY on the "${section}" section of their resume.
Give practical, specific mentor advice:
1. "whatToWrite": 3 concise bullet instructions on what recruiters expect in "${section}" for "${targetRole}".
2. "whatNotToWrite": 3 concrete mistakes candidates make in "${section}" that get resumes rejected.
3. "critique": honest 1-2 line review of their current section draft.
4. "improvedDraft": return ready-to-paste upgraded content matching the section:
   - If section is "summary": a single 2-3 sentence plain paragraph string.
   - If section is "skills": array of { "category": "...", "items": "..." }.
   - If section is "experience" or "projects": array of upgraded bullet strings or improved items preserving titles/orgs from currentSectionData.
   - If section is "certifications" or "achievements": array of concise strong strings.
   - If section is "contact": { "headline": "..." } punchy role headline.
   - If section is "education": short array of tips/formatted highlights string.
Return STRICT valid JSON only:
{
  "section": "${section}",
  "critique": "...",
  "whatToWrite": ["...", "...", "..."],
  "whatNotToWrite": ["...", "...", "..."],
  "powerVerbs": ["Verb1", "Verb2", "Verb3", "Verb4", "Verb5"],
  "improvedDraft": ...
}`;

    const userPrompt = `TARGET ROLE: ${targetRole} (${profession}, ${experienceLevel})
${targetJd ? `TARGET JOB DESCRIPTION EXCERPT:\n${String(targetJd).slice(0, 2000)}\n` : ''}
CURRENT "${section.toUpperCase()}" DRAFT:
${JSON.stringify(currentSectionData || {}, null, 2)}

STUDENT ROUGH NOTES / REQUEST:
${String(userNotes || 'Please review what I wrote, tell me mistakes to avoid, and write a stronger ATS version.')}`;

    const mentorResult = await runJsonPrompt({
      apiKey,
      model,
      systemPrompt,
      userPrompt,
      maxTokens: 2000,
    });

    if (!mentorResult || typeof mentorResult !== 'object') {
      return errorResponse(res, 'Could not generate mentor guidance. Please retry.', 502);
    }

    return successResponse(res, mentorResult, 'Mentor review ready');
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/ai/resume/ats-audit
 * Tracks the entire resume & reports ATS score, keyword gaps, and exact section mistakes with fixes.
 */
const auditResumeAts = async (req, res, next) => {
  try {
    const apiKey = resolveApiKey(req);
    if (!apiKey) {
      return errorResponse(res, 'Connect your Groq API key in Settings to run Deep AI ATS Audit.', 401);
    }

    const {
      model,
      resumeData = {},
      profession = 'CS / IT & Software',
      targetRole = 'Software Developer',
      experienceLevel = 'fresher',
      targetJd = '',
      templateId = 'tech_ats',
    } = req.body || {};

    const systemPrompt = `You are an Enterprise Applicant Tracking System (ATS) Simulator + Senior Recruiter.
Audit this candidate's resume thoroughly for the target role "${targetRole}" (${profession}, ${experienceLevel}) using layout "${templateId}".
Detect concrete mistakes:
- Weak passive phrasing ("responsible for", "helped with", "good communication", "hardworking")
- Missing quantifiable outcomes or unclear technical/domain depth
- Formatting/ATS red flags (missing headline, bloated summary, missing links for tech/design, irrelevant fluff like DOB/Marital Status/Full Street Address/Declaration)
- Keyword gaps compared to standard "${targetRole}" hiring criteria${targetJd ? ' AND the provided Target Job Description' : ''}.

Return STRICT valid JSON only:
{
  "overallScore": 78,
  "readinessLabel": "Shortlist Competitive" | "ATS Needs Work" | "Strong ATS Match",
  "hiringVerdict": "Honest 2-sentence recruiter verdict on whether this clears ATS and gets an interview call.",
  "sectionScores": {
    "contact": 85,
    "summary": 70,
    "skills": 80,
    "experience": 75,
    "projects": 80,
    "education": 90
  },
  "matchedKeywords": ["Keyword1", "Keyword2"],
  "missingKeywords": ["Missing1", "Missing2", "Missing3"],
  "strengths": ["Strength 1", "Strength 2"],
  "mistakes": [
    {
      "severity": "critical" | "warning" | "tip",
      "section": "summary" | "skills" | "experience" | "projects" | "education" | "contact" | "certifications",
      "issue": "Short crisp title of the exact mistake found in this resume",
      "whyAtsRejects": "Why recruiters or ATS penalize this",
      "howToFix": "Specific correction to make",
      "improvedExample": "Exact rewritten sentence/summary/items to fix it (optional)"
    }
  ]
}`;

    const audit = await runJsonPrompt({
      apiKey,
      model,
      systemPrompt,
      userPrompt: `${targetJd ? `TARGET JD:\n${String(targetJd).slice(0, 2500)}\n\n` : ''}RESUME DATA:\n${JSON.stringify(resumeData).slice(0, 11000)}`,
      maxTokens: 2600,
    });

    if (!audit || typeof audit !== 'object') {
      return errorResponse(res, 'AI ATS audit failed to parse. Please try again.', 502);
    }

    return successResponse(res, audit, 'ATS audit complete');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  parseAndUpgradeResume,
  mentorResumeSection,
  auditResumeAts,
};
