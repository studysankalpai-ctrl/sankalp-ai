/**
 * SANKALP AI • AI Viva-Voce Oral Examiner Controller
 * Simulates a realistic university external oral exam grounded in the official syllabus:
 * - Ingests complete prescribed unit syllabus and past university exam questions
 * - Generates high-yield, unit-specific oral viva questions
 * - Evaluates spoken candidate answers in real-time
 * - Asks natural follow-ups / cross-questions on partial responses
 * - Generates comprehensive post-viva university report cards
 */

const { chatCompletion } = require('../services/groqService');
const { getSubjectAcademicContext } = require('../services/analysisService');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Helper to build comprehensive syllabus and university examination context
 */
const buildVivaSyllabusContext = async (subjectId, unitNumber = null, topic = null) => {
  if (!subjectId) {
    const fallbackTopics = [
      'Core Definitions & Terminology',
      'Underlying Architecture & Working Principle',
      'Key Differences & Distinction Matrix',
      'Practical Implementation & Edge Cases',
      'Performance Optimization & Constraints',
    ];
    return {
      subjectName: 'University Academic Subject',
      subjectCode: '',
      scopeDesc: topic ? `Topic: ${topic}` : 'General Examination Syllabus',
      syllabusDetails: topic
        ? `Focus specifically on topic: ${topic}`
        : 'General university syllabus concepts and fundamental practicals.',
      activeUnit: null,
      distinctTopics: fallbackTopics,
    };
  }

  const academicContext = await getSubjectAcademicContext(subjectId);
  const subjectName = academicContext?.subject?.name || 'University Academic Subject';
  const subjectCode = academicContext?.subject?.code || '';
  const units = academicContext?.subject?.units || [];
  const importantTopicsList = (academicContext?.importantTopics || []).map((t) => t.topic_name).filter(Boolean);

  let scopeDesc = '';
  let syllabusDetails = '';
  let activeUnit = null;
  let relevantQuestions = [];
  let distinctTopics = [];

  if (unitNumber && units.length > 0) {
    activeUnit = units.find((u) => u.number === Number(unitNumber)) || null;
    if (activeUnit) {
      scopeDesc = `Unit ${activeUnit.number}: ${activeUnit.name}`;
      const unitTopicsText =
        activeUnit.topics && activeUnit.topics.length > 0 ? activeUnit.topics.join(', ') : '';
      const unitDesc = activeUnit.description || '';

      syllabusDetails =
        `OFFICIAL PRESCRIBED SYLLABUS FOR UNIT ${activeUnit.number} (${activeUnit.name}):\n` +
        `Detailed Syllabus Topics & Concepts:\n${unitDesc || unitTopicsText || activeUnit.name}`;

      // Collect unit topics
      if (activeUnit.topics && activeUnit.topics.length > 0) {
        distinctTopics = [...activeUnit.topics];
      } else if (unitDesc) {
        distinctTopics = unitDesc
          .split(/[,;\n•]+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 3 && !s.toLowerCase().includes('unit'));
      }

      // Add matching important topics
      const matchingImportant = importantTopicsList.filter(
        (t) =>
          typeof t === 'string' &&
          (t.toLowerCase().includes(`unit ${unitNumber}`) ||
            (activeUnit.name && t.toLowerCase().includes(activeUnit.name.toLowerCase().slice(0, 10))))
      );
      distinctTopics.push(...matchingImportant);

      if (distinctTopics.length === 0) {
        distinctTopics = [
          `${activeUnit.name} - Core Definition`,
          `${activeUnit.name} - Working Mechanism`,
          `${activeUnit.name} - Practical Execution`,
          `${activeUnit.name} - Key Comparison`,
          `${activeUnit.name} - Best Practices & Limits`,
        ];
      }

      // Filter past university questions from this unit
      relevantQuestions = (academicContext.sampleQuestions || [])
        .filter(
          (q) =>
            q.unit == unitNumber ||
            (typeof q.unit === 'string' &&
              q.unit.toLowerCase().includes(`unit ${unitNumber}`))
        )
        .slice(0, 10);
    } else {
      scopeDesc = `Unit ${unitNumber}`;
      syllabusDetails = `Prescribed syllabus for Unit ${unitNumber} of ${subjectName}.`;
      distinctTopics = [`Unit ${unitNumber} Foundations`, `Unit ${unitNumber} Methods`, `Unit ${unitNumber} Practical Applications`];
    }
  } else if (topic) {
    scopeDesc = `Topic: ${topic}`;
    syllabusDetails = `Prescribed syllabus focus area: ${topic} in ${subjectName}.`;
    distinctTopics = [
      `${topic} - Fundamentals`,
      `${topic} - Internal Architecture`,
      `${topic} - Practical Use-Cases`,
      `${topic} - Tradeoffs & Performance`,
      `${topic} - Common Errors & Edge Cases`,
    ];
  } else {
    scopeDesc = `Full Practical Syllabus of ${subjectName} (${subjectCode})`;
    syllabusDetails =
      `OFFICIAL PRESCRIBED COURSE SYLLABUS UNITS:\n` +
      units
        .map(
          (u) =>
            `[Unit ${u.number}: ${u.name}]\n${
              u.description || (u.topics || []).join(', ') || u.name
            }`
        )
        .join('\n\n');

    // Collect topics across all units
    for (const u of units) {
      if (u.topics && u.topics.length > 0) {
        distinctTopics.push(...u.topics.slice(0, 3));
      } else {
        distinctTopics.push(`Unit ${u.number}: ${u.name}`);
      }
    }
    distinctTopics.push(...importantTopicsList.slice(0, 10));

    relevantQuestions = (academicContext.sampleQuestions || []).slice(0, 12);
  }

  // Deduplicate and sanitize distinct topics
  distinctTopics = [...new Set(distinctTopics.map((t) => t.trim()))].filter((t) => t && t.length > 2);
  if (distinctTopics.length === 0) {
    distinctTopics = [
      'Foundational Concepts & Principles',
      'Core Process & Working Mechanism',
      'Distinction Matrix & Differences',
      'Memory / Resource Behavior',
      'Practical Implementation & Constraints',
    ];
  }

  // If past university questions exist, append them as high-yield viva references
  if (relevantQuestions.length > 0) {
    syllabusDetails +=
      `\n\nFREQUENTLY ASKED UNIVERSITY EXAM QUESTIONS FROM THIS SYLLABUS:\n` +
      relevantQuestions
        .map((q, idx) => `${idx + 1}. [${q.marks || 5} Marks] ${q.text}`)
        .join('\n');
  }

  // If active syllabus document extracted text is available, append relevant text
  if (
    academicContext?.syllabus?.extracted_text_snippet &&
    (!activeUnit || !activeUnit.description)
  ) {
    syllabusDetails += `\n\nCURRICULUM DOCUMENT REFERENCE:\n${academicContext.syllabus.extracted_text_snippet.substring(
      0,
      1500
    )}`;
  }

  return {
    subjectName,
    subjectCode,
    scopeDesc,
    syllabusDetails,
    activeUnit,
    distinctTopics,
  };
};

/**
 * Helper to enforce simple, clear, student-friendly language
 * Eliminates archaic, pompous GRE-level vocabulary (e.g., elucidate, delineate, concomitant)
 */
const getSimplicityDirectives = () => `
LANGUAGE CLARITY & SIMPLICITY RULES (MANDATORY):
- Use SIMPLE, CLEAR, EVERYDAY conversational language that undergraduate students can easily understand on first hearing.
- NEVER use pompous, overly academic, or archaic vocabulary:
  * FORBIDDEN WORDS: "elucidate", "delineate", "concomitant", "rudimentary", "engendered", "dichotomy", "paradigm", "postulate", "demarcation", "explicate", "juxtaposition", "commensurate", "underpinning", "substantiate", "efficacious", "quintessential", "perusal", "discrepancy", "manifestation".
  * INSTEAD USE SIMPLE WORDS: "explain", "describe", "what is", "how does it work", "why do we use", "what is the main difference between", "what happens when", "give a quick example".
- Keep technical terms (e.g. "Pointer", "Semaphore", "Deadlock", "Process", "Thread", "Primary Key", "Stack") 100% accurate, but make the framing, sentence structure, and questions simple and direct.
- Spoken questions MUST be short (1-2 sentences maximum) so they sound natural and easy when spoken by text-to-speech.
- NATURAL SPOKEN DELIVERY RULES (CRITICAL): Write spoken text exactly as a person talks out loud — NEVER put parentheses or brackets inside spoken questions/feedback, NEVER write both long form and short form together (e.g., do NOT write "Structured Query Language (SQL)" or "Application Programming Interface (API)"; just say "SQL" or "API"), NEVER use slashes ("UI/UX" -> "UI and UX") or written abbreviations ("e.g.", "i.e.", "etc.", "vs.").
- Examiner verbal reactions must be kind, clear, and constructive: explain what was good and what was missed in simple words.
- Model answers ("model_answer") must be clean, 1-2 sentence textbook-authentic answers that a student can easily remember and say out loud.
`;

/**
 * Placement & HR Mock Interview Helpers
 * Supports all academic/industry departments, custom self-typed roles,
 * browser-extracted resume context (never persisted on server), and competency scoring.
 */
const SPOKEN_DELIVERY_RULES = `
NATURAL HUMAN VOICE & CONVERSATIONAL CADENCE RULES (STRICT FOR ALL SPOKEN FIELDS):
- Write "greeting_text", "question_text", "examiner_reaction", and "next_question_text" EXACTLY like a real human speaking naturally on a live video/voice interview — NEVER like a textbook or written essay!
- ZERO parentheses (...) or brackets [...] anywhere inside spoken fields!
- NEVER write both full form AND acronym together (e.g., NEVER say "Software Development Engineer (SDE)" or "Database Management System (DBMS)" — pick the natural spoken form like "Software Development Engineer", "DBMS", "API", or "SQL").
- NEVER use slashes inside speech ("frontend/backend" -> "frontend or backend", "UI/UX" -> "UI and UX", "C/C++" -> "C or C plus plus").
- NEVER use written abbreviations ("e.g.", "i.e.", "etc.", "vs.", "w.r.t.") — say "for example", "meaning", "and so on", "versus".
- Use natural spoken contractions ("I'm", "we'll", "you've", "that's", "let's", "don't") and commas for smooth human breathing rhythm!`;

const getPlacementLanguageDirectives = (language = 'english') => {
  if (language === 'hindi') {
    return `SPOKEN INTERVIEW LANGUAGE: CONVERSATIONAL HINDI (DEVANAGARI SCRIPT).
- Write spoken interviewer dialogue, greetings, feedback, and questions in natural, warm Indian corporate Hindi (Devanagari).
- Keep standard industry/technical terms (API, Database, Balance Sheet, ROI, React, CAD, KPI) in clean English words where professionals naturally use them — NO parentheses!
- Strictly avoid heavy archaic/bookish Urdu or Sanskritized words. Keep spoken questions crisp (1-2 sentences) so voice flows smoothly.
${SPOKEN_DELIVERY_RULES}`;
  }
  if (language === 'hinglish') {
    return `SPOKEN INTERVIEW LANGUAGE: NATURAL HINGLISH (LATIN / ROMAN SCRIPT).
- Speak like a warm, sharp Indian hiring manager talking casually yet professionally in Roman Hinglish ("Aapne apne resume mein jo MERN project likha hai, usme aapka exact role kya tha?").
- Keep technical terms in simple English with ZERO parentheses or textbook slashes. Keep questions crisp (1-2 sentences).
${SPOKEN_DELIVERY_RULES}`;
  }
  return `SPOKEN INTERVIEW LANGUAGE: CLEAR CONVERSATIONAL CORPORATE ENGLISH.
- Speak warmly and naturally like a real senior interviewer talking one-on-one — contractions allowed, short crisp phrasing, realistic cadence (1-2 sentences per question).
${SPOKEN_DELIVERY_RULES}`;
};

const getPlacementRoundFocus = (roundType = 'mixed', qNum = 1, totalQ = 5, hasResume = false) => {
  if (roundType === 'hr') {
    return 'BEHAVIORAL & HR PANEL ROUND: Focus on STAR-method behavioral scenarios, teamwork, conflict resolution, ownership, adaptability, ethics, and career motivation.';
  }
  if (roundType === 'project_resume') {
    return hasResume
      ? 'RESUME & PROJECT DEEP-DIVE ROUND: Grill the candidate strictly on projects, skills, tools, certifications, or internships listed in their resume. Ask about architecture, challenges faced, metrics, and personal contribution.'
      : 'PROJECT & PORTFOLIO DEEP-DIVE ROUND: Probe the candidate on their flagship practical project, hands-on tools, design choices, challenges solved, and measurable impact.';
  }
  if (roundType === 'technical') {
    return 'DOMAIN TECHNICAL ROUND: Focus heavily on core domain fundamentals, practical real-world scenarios, trade-offs, troubleshooting, and applied problem-solving for the target role.';
  }
  // Mixed Full Placement Panel
  if (qNum === 1) {
    return hasResume
      ? 'OPENING WARM-UP + RESUME HOOK: Greet briefly and ask a focused opening question referencing a standout skill or project from their resume or self-introduction.'
      : 'OPENING WARM-UP: Greet briefly and ask a crisp introductory question tying their background to the target role.';
  }
  if (qNum >= totalQ) {
    return 'CLOSING HR / FIT QUESTION: Ask a realistic behavioral or situational HR question (e.g., handling pressure, deadline conflict, or why this role).';
  }
  if (qNum === totalQ - 1 && totalQ >= 4) {
    return 'SCENARIO / PROBLEM-SOLVING ROUND: Give a concise real-world workplace problem or edge case and ask how they would approach and solve it.';
  }
  return hasResume
    ? 'CORE ROLE + RESUME VERIFICATION: Ask a domain-specific technical/practical question tied to the target role or probe one specific skill/project claimed in the resume.'
    : 'CORE ROLE DOMAIN QUESTION: Ask a core practical/technical interview question essential for someone applying to this role.';
};

const computePlacementHiringBand = (percentage) => {
  if (percentage >= 88) {
    return { grade: 'A+ | Immediate Offer Ready', recommendation: 'Strong Hire' };
  }
  if (percentage >= 75) {
    return { grade: 'A | Shortlist Ready', recommendation: 'Shortlist / Good Fit' };
  }
  if (percentage >= 60) {
    return { grade: 'B | Interview Competitive', recommendation: 'Shortlist / Good Fit' };
  }
  if (percentage >= 45) {
    return { grade: 'C | Needs Mock Practice', recommendation: 'Borderline / Needs Prep' };
  }
  return { grade: 'D | Foundation Building', recommendation: 'Not Ready Yet' };
};

const extractCandidateIdentity = (explicitName = '', resumeText = '') => {
  const cleanLine = (s) =>
    String(s || '')
      .replace(/^(candidate\s*name|full\s*name|name)\s*[:\-]\s*/i, '')
      .replace(/[^A-Za-z.\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const toTitleCase = (s) =>
    s
      .split(' ')
      .filter(Boolean)
      .map((w) => (w === w.toUpperCase() && w.length > 1 ? w[0] + w.slice(1).toLowerCase() : w))
      .join(' ');

  const explicit = cleanLine(explicitName).slice(0, 60);
  if (explicit && explicit.length >= 2) {
    const titled = toTitleCase(explicit);
    return { fullName: titled, firstName: titled.split(' ')[0] };
  }

  if (resumeText && typeof resumeText === 'string') {
    const skipPattern =
      /(@|http|www\.|linkedin|github|portfolio|resume|curriculum\s*vitae|^cv$|bio\s*data|summary|objective|profile|education|experience|skills|projects|contact|address|declaration|phone|mobile|email|dob|b\.?tech|m\.?tech|mca|bca|mba|b\.?com|software|developer|engineer|analyst)/i;
    const lines = resumeText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 14);

    for (const rawLine of lines) {
      if (rawLine.length < 3 || rawLine.length > 48) continue;
      if (/\d{4,}/.test(rawLine)) continue;
      if (skipPattern.test(rawLine)) continue;
      const cleaned = cleanLine(rawLine);
      const words = cleaned.split(' ').filter((w) => w.length >= 2);
      if (words.length >= 1 && words.length <= 4 && /^[A-Za-z]/.test(cleaned)) {
        const titled = toTitleCase(cleaned);
        return { fullName: titled, firstName: titled.split(' ')[0] };
      }
    }
  }

  return { fullName: '', firstName: '' };
};

const handleStartPlacementSession = async (req, res, payload) => {
  const {
    apiKey,
    department = 'Computer Science & IT',
    targetRole = 'Software Developer',
    roundType = 'mixed',
    experienceLevel = 'fresher',
    resumeText = '',
    resumeFileName = '',
    candidateName = '',
    interviewerName = 'Ananya',
    difficulty = 'strict',
    language = 'english',
    totalQuestions = 5,
    model = 'openai/gpt-oss-120b',
  } = payload;

  if (!apiKey) {
    return errorResponse(res, 'Groq API key is required', 400);
  }

  const safeDept = String(department || 'General Discipline').trim().slice(0, 120);
  const safeRole = String(targetRole || 'Entry-Level Professional').trim().slice(0, 120);
  const safeResume = String(resumeText || '').trim().slice(0, 8000);
  const totalQ = Math.min(Math.max(Number(totalQuestions) || 5, 3), 12);
  const hasResume = safeResume.length > 40;
  const safeInterviewer = String(interviewerName || 'Ananya').trim().slice(0, 40) || 'Ananya';
  const { fullName: candidateFullName, firstName: candidateFirstName } = extractCandidateIdentity(
    candidateName,
    safeResume
  );

  const personaDesc =
    difficulty === 'strict'
      ? `You are ${safeInterviewer}, a Senior Hiring Panelist / Bar-Raiser Interviewer: crisp, sharp, realistic corporate expectations, probes vague answers thoroughly.`
      : `You are ${safeInterviewer}, a Supportive Campus Placement Mentor / Senior Panelist: warm, encouraging, realistic executive conversation while checking real readiness.`;

  const systemPrompt = `You are ${safeInterviewer} on the SANKALP Live Hiring Panel, conducting an authentic spoken PLACEMENT & HR MOCK INTERVIEW.

TARGET INTERVIEW BRIEF:
- Candidate Name: ${candidateFullName || 'Not explicitly listed (check resume header or address warmly as candidate)'}
- Candidate First Name (use warmly & naturally): ${candidateFirstName || 'N/A'}
- Interviewer Name (YOUR identity): ${safeInterviewer}
- Department / Stream: ${safeDept}
- Target Job Role: ${safeRole}
- Candidate Level: ${experienceLevel}
- Interview Round Style: ${roundType}
- Total Planned Questions: ${totalQ}
${hasResume ? `- Candidate Resume (${resumeFileName || 'Uploaded Resume'}) Extracted Text:\n"""\n${safeResume}\n"""` : '- No resume file attached (rely on department, target role, and candidate level).'}

PERSONA: ${personaDesc}

${getPlacementLanguageDirectives(language)}

OPENING & PROPER PROFESSIONAL INTRODUCTION INSTRUCTION:
- You are opening a REAL one-on-one corporate interview call. Sound genuinely human, composed, and personal — NEVER robotic.
- Stage guidance: ${getPlacementRoundFocus(roundType, 1, totalQ, hasResume)}
- "greeting_text" (2-3 natural spoken sentences):
  1. ${candidateFirstName ? `Greet ${candidateFirstName} warmly by their first name ("Hello ${candidateFirstName}..." / "Namaste ${candidateFirstName}...")` : 'If a name is visible at the top of the resume, greet the candidate warmly by their first name; otherwise offer a warm greeting'}.
  2. Introduce yourself by name ("I'm ${safeInterviewer}...") and briefly set the interview agenda (discussing their background, projects/domain depth, and situational fit over ${totalQ} focused questions)${hasResume ? ', naturally noting one specific highlight, project, skill, or degree from their resume so they feel genuinely seen' : ''}.
- "question_text" (1-2 natural conversational sentences, NO "Question 1" numbering):
  ${roundType === 'hr' || roundType === 'mixed'
    ? `- Ask ${candidateFirstName || 'them'} for a natural opening self-introduction tailored to ${safeRole}${hasResume ? ' (referencing their resume naturally)' : ''}.`
    : roundType === 'project_resume'
      ? `- Smoothly invite ${candidateFirstName || 'them'} to briefly introduce themselves and walk you through a flagship project or experience ${hasResume ? 'from their resume' : 'they built'}.`
      : `- Smoothly transition from your greeting into a clear, conversational opening domain question for ${safeRole}.`}
- Also extract "candidate_name" cleanly from the resume header if visible (or use "${candidateFullName}"), returning "" only if no name exists anywhere.
- CRITICAL SPEECH RULES: NO markdown, NO asterisks, NO bullet points, NO "Question 1", NO emojis anywhere.

Respond ONLY in valid JSON with this exact shape:
{
  "candidate_name": "${candidateFullName || 'Full Name if found in resume else empty string'}",
  "greeting_text": "Warm 2-3 sentence interviewer self-intro addressing candidate by name + resume highlight",
  "question_number": 1,
  "topic_tested": "short competency/topic label",
  "question_text": "Natural conversational opening question (no numbering)",
  "hint_keywords": ["keyword1", "keyword2", "keyword3"]
}`;

  let raw = '';
  try {
    raw = await chatCompletion({
      apiKey,
      model,
      temperature: 0.4,
      jsonMode: true,
      maxTokens: 700,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Open the ${roundType} interview personally as ${safeInterviewer} for candidate "${candidateFullName || 'Applicant'}" applying for ${experienceLevel} ${safeRole} (${safeDept}).`,
        },
      ],
    });
  } catch (err) {
    return errorResponse(res, err?.message || 'Failed to start placement interview with Groq', 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const nameCall = candidateFirstName ? ` ${candidateFirstName}` : '';
    parsed = {
      candidate_name: candidateFullName,
      greeting_text:
        language === 'hindi'
          ? `नमस्ते${nameCall}! मैं ${safeInterviewer} हूँ और ${safeRole} पद के लिए आज आपका मॉक प्लेसमेंट इंटरव्यू ले रही हूँ। ${hasResume ? 'मैंने आपका रेज़्यूमे देखा है, और ' : ''}अगले कुछ मिनटों में हम आपके अनुभव, मुख्य स्किल्स और कुछ व्यावहारिक स्थितियों पर बात करेंगे।`
          : language === 'hinglish'
            ? `Hello${nameCall}, good to connect with you! Main ${safeInterviewer} hoon aur aaj ${safeRole} role ke liye aapka interview conduct kar rahi hoon. ${hasResume ? 'Maine aapka resume go-through kar liya hai, aur ' : ''}aaj hum aapke background, projects aur real scenarios par baat karenge.`
            : `Hello${nameCall}, great to meet you! I'm ${safeInterviewer}, and I'll be conducting your interview today for the ${safeRole} role. ${hasResume ? 'I have gone through your resume, and over ' : 'Over '}the next few minutes we will walk through your background, practical problem-solving, and team scenarios.`,
      question_number: 1,
      topic_tested: hasResume ? 'Introduction & Resume Walkthrough' : 'Candidate Introduction',
      question_text:
        language === 'hindi'
          ? `शुरुआत करने के लिए${nameCall ? `, ${candidateFirstName}` : ''}, कृपया अपना संक्षिप्त परिचय दें और किसी ऐसे प्रोजेक्ट या स्किल के बारे में बताएं जो आपको ${safeRole} भूमिका के लिए सबसे बेहतर तैयार करती है।`
          : language === 'hinglish'
            ? `To start off${nameCall ? `, ${candidateFirstName}` : ''}, apna ek crisp introduction dijiye aur kisi aise project ya strength ke baare mein batayein jo aapko ${safeRole} role ke liye strong fit banati hai.`
            : `To kick things off comfortably${nameCall ? `, ${candidateFirstName}` : ''}, could you introduce yourself briefly and share one project or achievement that prepares you best for the ${safeRole} role?`,
      hint_keywords: ['self-introduction', 'key project', 'role alignment'],
    };
  }

  const aiDetectedIdentity = extractCandidateIdentity(parsed.candidate_name || candidateFullName, safeResume);

  return successResponse(
    res,
    {
      ...parsed,
      candidateName: aiDetectedIdentity.fullName,
      candidateFirstName: aiDetectedIdentity.firstName,
      interviewerName: safeInterviewer,
      syllabus_topic_tested: parsed.topic_tested || parsed.syllabus_topic_tested || '',
      mode: 'placement',
      department: safeDept,
      targetRole: safeRole,
      roundType,
      experienceLevel,
      hasResume,
    },
    'Placement interview started'
  );
};

const handleRespondPlacementTurn = async (req, res, payload) => {
  const {
    apiKey,
    department = 'Computer Science & IT',
    targetRole = 'Software Developer',
    roundType = 'mixed',
    experienceLevel = 'fresher',
    resumeText = '',
    resumeFileName = '',
    candidateName = '',
    interviewerName = 'Ananya',
    difficulty = 'strict',
    language = 'english',
    questionNumber = 1,
    totalQuestions = 5,
    currentQuestionText = '',
    candidateSpokenAnswer = '',
    previousHistory = [],
    isCrossQuestion = false,
    model = 'openai/gpt-oss-120b',
  } = payload;

  if (!apiKey) {
    return errorResponse(res, 'Groq API key is required', 400);
  }

  const safeDept = String(department || 'General Discipline').trim().slice(0, 120);
  const safeRole = String(targetRole || 'Entry-Level Professional').trim().slice(0, 120);
  const safeResume = String(resumeText || '').trim().slice(0, 8000);
  const qNum = Number(questionNumber) || 1;
  const totalQ = Math.min(Math.max(Number(totalQuestions) || 5, 3), 12);
  const hasResume = safeResume.length > 40;
  const safeInterviewer = String(interviewerName || 'Ananya').trim().slice(0, 40) || 'Ananya';
  const { fullName: candidateFullName, firstName: candidateFirstName } = extractCandidateIdentity(
    candidateName,
    safeResume
  );
  const answerText = String(candidateSpokenAnswer || '').trim() || '[Candidate skipped or stayed silent]';
  const wasSkipped =
    !candidateSpokenAnswer ||
    candidateSpokenAnswer.trim().length < 3 ||
    candidateSpokenAnswer.includes('[Skipped') ||
    candidateSpokenAnswer.includes('[No answer');

  const isLastMainQuestion = qNum >= totalQ;
  const shouldWrapUp = isLastMainQuestion || (isCrossQuestion && qNum >= totalQ);

  const historySummary = Array.isArray(previousHistory)
    ? previousHistory
        .map(
          (item, i) =>
            `Q${item.q_no || i + 1} (${item.topic || 'General'}): ${item.question}\nCandidate Answer: ${item.answer}\nScore: ${item.score}/10`
        )
        .join('\n---\n')
    : '';

  const nextQNum = isCrossQuestion ? qNum : qNum + 1;
  const nextStageInstruction = shouldWrapUp
    ? `THIS IS THE FINAL EVALUATION TURN. Do NOT ask a next question. Address ${candidateFirstName || 'the candidate'} warmly in "examiner_reaction" as a natural closing before wrapping up the interview, and generate the complete "report_card" summarizing all turns accurately.`
    : `NEXT QUESTION TARGET (Question ${nextQNum} of ${totalQ}): ${getPlacementRoundFocus(
        roundType,
        nextQNum,
        totalQ,
        hasResume
      )}. NEVER repeat a topic or question already asked in transcript history!`;

  const personaDesc =
    difficulty === 'strict'
      ? `${safeInterviewer} — Senior Corporate Bar-Raiser: attentive, fair, incisive; probes vague claims & resume depth personally.`
      : `${safeInterviewer} — Supportive Campus Placement Lead: attentive, warm, constructive human conversation while grading honestly.`;

  const systemPrompt = `You are ${safeInterviewer}, conducting a live spoken PLACEMENT & HR INTERVIEW conversation.

ROLE & CANDIDATE CONTEXT:
- Candidate Name: ${candidateFullName || 'Candidate'}${candidateFirstName ? ` (First Name: ${candidateFirstName})` : ''}
- Interviewer Name (YOU): ${safeInterviewer}
- Department / Stream: ${safeDept}
- Target Job Role: ${safeRole}
- Candidate Level: ${experienceLevel}
- Round Type: ${roundType}
- Question Just Answered: #${qNum} of ${totalQ} (isCrossQuestion=${Boolean(isCrossQuestion)})
${hasResume ? `- Resume (${resumeFileName || 'Resume'}) Context:\n"""\n${safeResume.slice(0, 5000)}\n"""` : ''}

PERSONA: ${personaDesc}
${getPlacementLanguageDirectives(language)}

EVALUATION & HUMAN CONVERSATION RULES:
1. Evaluate "candidateSpokenAnswer" accurately for role relevance, clarity, structured thinking (e.g. STAR examples), and technical/domain depth.
2. Tolerate minor Speech-to-Text homophone typos when the intended meaning is clear.
3. Active Listening & Personal Touch in "examiner_reaction" (1-2 natural spoken sentences):
   - Respond directly to a concrete point they ACTUALLY just said, just like a real interviewer sitting across the table!
   - ${candidateFirstName ? `Address the candidate naturally by their first name ("${candidateFirstName}") in key pivots, follow-up probes, or warm acknowledgments (especially on closing turns, or naturally like "That makes sense, ${candidateFirstName}..." / "Hold on ${candidateFirstName}, ..."), without forcing it unnaturally into every sentence.` : 'If their name appears in the resume, use their first name naturally in pivots or closing remarks.'}
   - Vary openings organically ("Makes sense — separating...", "Appreciate you walking me through that.", "Fair point, though in production...", "Okay, interesting angle."). NEVER repeat canned phrases like "Good effort!".
   - If the candidate skipped or said "I don't know", respond gracefully ("No problem at all${candidateFirstName ? `, ${candidateFirstName}` : ''}, thank you for being straightforward. Let's keep moving.") and score 0-1.
4. Keep "model_answer" as a concise 1-2 sentence written benchmark note for their post-interview review & PDF report card (not read aloud mid-call).
5. Conversational "next_question_text" (1-2 natural spoken sentences):
   - Include a smooth conversational bridge inside the question ("Building on what you mentioned${candidateFirstName ? `, ${candidateFirstName}` : ''}...", "Shifting gears slightly toward problem-solving...", "Coming back to one detail from your resume...").
   - NEVER include numbering ("Question 2:", "Q3:", "Next question:") or markdown/emojis!
6. ${
    !shouldWrapUp && !isCrossQuestion && !wasSkipped
      ? 'You MAY optionally set "needs_cross_question": true ONLY if the answer was half-baked or vague on a critical project/concept; otherwise advance naturally to Question ' +
        (qNum + 1) +
        '.'
      : 'Set "needs_cross_question": false.'
  }
7. ${nextStageInstruction}

PRIOR TRANSCRIPT SO FAR:
${historySummary || 'None yet (this was Q1).'}

CURRENT TURN TO EVALUATE:
Question asked: "${currentQuestionText}"
Candidate spoken answer: "${answerText}"

Respond ONLY in valid JSON using this schema:
{
  "score_this_answer": 0-10,
  "verdict": "Excellent" | "Strong" | "Acceptable" | "Vague" | "Missed",
  "examiner_reaction": "1-2 short spoken feedback sentences",
  "model_answer": "concise 1-2 sentence benchmark answer the interviewer wanted to hear",
  "needs_cross_question": false,
  "is_final": ${shouldWrapUp ? 'true' : 'false'},
  "next_question_number": ${shouldWrapUp ? qNum : nextQNum},
  "next_topic_tested": "short label for next topic or Summary",
  "next_question_text": ${shouldWrapUp ? '""' : '"short 1-2 sentence spoken question for candidate"'},
  "report_card": ${
    shouldWrapUp
      ? `{
    "strengths": ["2-4 concrete placement strengths observed"],
    "improvements": ["2-4 concrete areas to practice before real interviews"],
    "examiner_final_remarks": "2-3 sentence honest placement panel verdict and prep advice",
    "competencies": {
      "technical_depth": 0-10,
      "communication_clarity": 0-10,
      "problem_solving": 0-10,
      "role_resume_fit": 0-10
    },
    "question_breakdown": [
      { "q_no": 1, "question": "...", "score": 0-10, "remarks": "short note" }
    ]
  }`
      : 'null'
  }
}`;

  let raw = '';
  try {
    raw = await chatCompletion({
      apiKey,
      model,
      temperature: 0.3,
      jsonMode: true,
      maxTokens: shouldWrapUp ? 1400 : 750,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Evaluate Q${qNum} for ${safeRole} (${safeDept}). Current answer: "${answerText}"`,
        },
      ],
    });
  } catch (err) {
    return errorResponse(res, err?.message || 'Failed to evaluate placement answer with Groq', 502);
  }

  let resultJson;
  try {
    resultJson = JSON.parse(raw);
  } catch {
    resultJson = {
      score_this_answer: wasSkipped ? 1 : 6,
      verdict: wasSkipped ? 'Missed' : 'Acceptable',
      examiner_reaction: wasSkipped
        ? language === 'hindi'
          ? 'कोई बात नहीं, स्पष्ट बताने के लिए धन्यवाद। चलिए हम अगले विषय की ओर बढ़ते हैं।'
          : 'No problem at all, appreciate you being upfront. Let us move forward smoothly.'
        : language === 'hindi'
          ? 'समझ गया, आपका दृष्टिकोण स्पष्ट है। रियल इंटरव्यू में अपने उदाहरण के साथ परिणाम या आंकड़े जोड़ना इसे और प्रभावी बनाएगा।'
          : 'Got it, thanks for walking me through that. Adding one measurable outcome or real example will make this even stronger.',
      model_answer: 'Structure your response with context, specific actions taken, and measurable results.',
      needs_cross_question: false,
      is_final: shouldWrapUp,
      next_question_number: shouldWrapUp ? qNum : nextQNum,
      next_topic_tested: `${safeRole} Readiness`,
      next_question_text: shouldWrapUp
        ? ''
        : language === 'hindi'
          ? `इसी से जुड़ा एक व्यावहारिक परिदृश्य देखते हैं — ${safeRole} के रूप में यदि आपको किसी अचानक आई चुनौती को कम समय में संभालना हो, तो आपकी प्राथमिकता क्या रहेगी?`
          : `Shifting slightly into a real-world scenario, how would you prioritize when facing a sudden tight deadline or conflicting requirement as a ${safeRole}?`,
      report_card: shouldWrapUp
        ? {
            strengths: ['Completed full live voice placement simulation'],
            improvements: ['Add structured STAR examples and measurable outcomes'],
            examiner_final_remarks: `Solid mock interview practice for ${safeRole}. Keep sharpening concise structured responses.`,
            competencies: {
              technical_depth: wasSkipped ? 5 : 7,
              communication_clarity: 7,
              problem_solving: 6,
              role_resume_fit: hasResume ? 7 : 6,
            },
            question_breakdown: [],
          }
        : null,
    };
  }

  // Deterministic backend scorecard math (zero LLM arithmetic error)
  const clampedCurrentScore = Math.min(Math.max(Number(resultJson.score_this_answer ?? resultJson.marks_awarded) || 0, 0), 10);
  resultJson.score_this_answer = clampedCurrentScore;
  resultJson.marks_awarded = clampedCurrentScore;
  resultJson.verbal_feedback = resultJson.verbal_feedback || resultJson.examiner_reaction || '';
  resultJson.examiner_reaction = resultJson.verbal_feedback;
  resultJson.syllabus_topic_tested = resultJson.next_topic_tested || resultJson.syllabus_topic_tested || '';
  resultJson.is_cross_question = Boolean(resultJson.is_cross_question ?? resultJson.needs_cross_question);

  if (resultJson.report_card || resultJson.is_final) {
    resultJson.is_final = true;
    const allTurnScores = [
      ...(Array.isArray(previousHistory) ? previousHistory.map((h) => Math.min(Math.max(Number(h.score ?? h.marks) || 0, 0), 10)) : []),
      clampedCurrentScore,
    ];
    const totalMarksScored = allTurnScores.reduce((acc, s) => acc + s, 0);
    const totalMaxMarks = Math.max(allTurnScores.length, 1) * 10;
    const percentage = Math.round((totalMarksScored / totalMaxMarks) * 100);
    const { grade, recommendation } = computePlacementHiringBand(percentage);

    const baseCard = resultJson.report_card || {};
    const comp = baseCard.competencies || {};
    const clampComp = (v, fallback) => Math.min(Math.max(Math.round((Number(v) || fallback) * 10) / 10, 0), 10);
    const avg10 = Math.round((percentage / 10) * 10) / 10;

    resultJson.report_card = {
      ...baseCard,
      mode: 'placement',
      candidateName: candidateFullName,
      candidateFirstName,
      interviewerName: safeInterviewer,
      department: safeDept,
      targetRole: safeRole,
      roundType,
      experienceLevel,
      resumeAnalyzed: hasResume,
      resumeFileName: hasResume ? resumeFileName || 'Uploaded Resume' : '',
      overall_score: totalMarksScored,
      max_possible_score: totalMaxMarks,
      percentage,
      grade,
      hiring_recommendation: recommendation,
      competencies: {
        technical_depth: clampComp(comp.technical_depth, avg10),
        communication_clarity: clampComp(comp.communication_clarity, avg10),
        problem_solving: clampComp(comp.problem_solving, avg10),
        role_resume_fit: clampComp(comp.role_resume_fit, avg10),
      },
      strengths:
        Array.isArray(baseCard.strengths) && baseCard.strengths.length > 0
          ? baseCard.strengths
          : [`Demonstrated genuine interest and engagement for ${safeRole}`],
      improvements:
        Array.isArray(baseCard.improvements) && baseCard.improvements.length > 0
          ? baseCard.improvements
          : ['Practice framing answers with concrete metrics and clear trade-offs'],
      examiner_final_remarks:
        baseCard.examiner_final_remarks ||
        `Mock interview completed for ${candidateFullName || 'candidate'} — ${safeRole} (${safeDept}) with ${percentage}% readiness (${recommendation}).`,
    };
  }

  return successResponse(
    res,
    { ...resultJson, mode: 'placement', candidateName: candidateFullName, candidateFirstName, interviewerName: safeInterviewer },
    'Placement turn evaluated'
  );
};

/**
 * Helper to build language instructions for Hindi, Hinglish, or English
 */
const getLanguageGuidance = (language = 'english') => {
  const simplicity = getSimplicityDirectives();

  if (language === 'hindi') {
    return `${simplicity}
CRITICAL LANGUAGE REQUIREMENT (HINDI - सरल हिंदी):
- You MUST speak, greet, ask viva questions, and provide feedback in simple, natural, conversational Hindi (सरल और स्पष्ट हिंदी).
- DO NOT use archaic, hyper-formal, or heavy Sanskritized words (e.g. avoid "अभिकलित्र", "समवर्ती प्रक्रम", "प्रत्यक्षीकरण").
- Write standard technical keywords in English/Hinglish brackets for 100% clarity (e.g. "पॉइंटर (Pointer)", "मेमोरी (Memory)", "ऑपरेटिंग सिस्टम (Operating System)", "प्राइमरी की (Primary Key)").
- Example spoken question: "नमस्ते उम्मीदवार। आपकी मौखिक परीक्षा शुरू होती है। पहला सवाल: सी भाषा में पॉइंटर (Pointer) क्या होता है और हम इसका मुख्य उपयोग क्यों करते हैं?"`;
  }

  if (language === 'hinglish') {
    return `${simplicity}
CRITICAL LANGUAGE REQUIREMENT (HINGLISH - सरल कॉलेज मिक्स):
- You MUST speak, greet, ask viva questions, and give feedback in natural, friendly Indian College Hinglish (the conversational mix of Hindi & English that professors use to make students comfortable).
- Keep sentences short, smooth, and friendly without complex English tongue-twisters.
- Example spoken question: "Namaste candidate. Aapka oral viva start ho raha hai. First question: C language me Pointer kya hota hai aur iska main use kya hai?"`;
  }

  return `${simplicity}
CRITICAL LANGUAGE REQUIREMENT (ENGLISH - SIMPLE & DIRECT):
- Use clean, simple, student-friendly conversational English.
- Avoid big, flowery, or complex words. Make questions direct and easy to comprehend on first listen.
- Example spoken question: "Welcome candidate! Let's start your oral viva exam. Question 1: What is a pointer in C, and why do we use it in programming?"`;
};

/**
 * POST /api/ai/viva/start
 * Initialize a live oral viva session & generate Question #1 strictly based on Unit Syllabus
 */
const startVivaSession = async (req, res, next) => {
  try {
    const {
      apiKey,
      mode = 'viva', // 'viva' | 'placement'
      department,
      targetRole,
      roundType,
      experienceLevel,
      resumeText,
      resumeFileName,
      candidateName,
      interviewerName,
      subjectId,
      unitNumber = null,
      topic = null,
      difficulty = 'strict', // 'strict' | 'friendly'
      language = 'english', // 'english' | 'hindi' | 'hinglish'
      totalQuestions = 5,
      model = 'openai/gpt-oss-120b',
    } = req.body;

    if (mode === 'placement') {
      return await handleStartPlacementSession(req, res, {
        apiKey,
        department,
        targetRole,
        roundType,
        experienceLevel,
        resumeText,
        resumeFileName,
        candidateName,
        interviewerName,
        difficulty,
        language,
        totalQuestions,
        model,
      });
    }

    if (!apiKey) {
      return errorResponse(res, 'Groq API key required to start AI Viva', 401);
    }

    const { subjectName, subjectCode, scopeDesc, syllabusDetails, activeUnit, distinctTopics } =
      await buildVivaSyllabusContext(subjectId, unitNumber, topic);

    const firstTopic = distinctTopics[0] || (activeUnit ? activeUnit.name : 'Foundational Principles');

    const prompt = `You are a university professor conducting an official, real-time Oral Viva-Voce examination for college students.

SUBJECT: ${subjectName} ${subjectCode ? `(${subjectCode})` : ''}
EXAMINATION SCOPE: ${scopeDesc}
EXAMINER PERSONA: ${
      difficulty === 'strict'
        ? 'Strict but fair External Examiner: Evaluates conceptual depth and accuracy, but formulates questions in SIMPLE, DIRECT, student-friendly language. Strictly avoids hard, rare, or pompous vocabulary.'
        : 'Supportive University Professor: Encouraging and patient, asking clear questions in simple, everyday conversational language.'
    }

${getLanguageGuidance(language)}

OFFICIAL PRESCRIBED SYLLABUS & TOPICS TO TEST:
${syllabusDetails}

TOPIC DIVERSITY REQUIREMENT:
The syllabus contains these distinct topics:
${distinctTopics.map((t, idx) => `  ${idx + 1}. ${t}`).join('\n')}

CRITICAL EXAMINER INSTRUCTIONS:
1. You MUST formulate Question 1 strictly testing Topic #1: "${firstTopic}".
2. Question 1 must test this specific topic directly (definition, internal working, difference, or practical use).
3. LANGUAGE CLARITY (MANDATORY): The question MUST be formulated in simple, clear, conversational words (1-2 sentences maximum). Strictly NO high-level or archaic vocabulary like "elucidate", "delineate", "concomitant", "rudimentary", "dichotomy". Keep it so clear that any undergraduate student grasps it immediately on first hearing.
4. Set "syllabus_topic_tested": "${firstTopic}".
5. Provide a warm, brief verbal opening greeting (~1 sentence) introducing the viva and the unit scope in simple words.

OUTPUT FORMAT:
Respond with a strictly valid JSON object ONLY:
{
  "greeting": "Verbal opening greeting spoken by examiner in simple, natural words",
  "question_number": 1,
  "total_questions": ${totalQuestions},
  "question_text": "The simple, clear oral viva question spoken to the candidate",
  "syllabus_topic_tested": "${firstTopic}",
  "expected_keywords": ["keyword 1", "keyword 2", "keyword 3"]
}`;

    const completion = await chatCompletion({
      apiKey,
      messages: [{ role: 'user', content: prompt }],
      model,
      temperature: 0.35,
      max_tokens: 1000,
    });

    let resultJson;
    try {
      const cleaned = completion.content.replace(/```json\n?|```/gi, '').trim();
      resultJson = JSON.parse(cleaned);
    } catch {
      resultJson = {
        greeting:
          language === 'hindi'
            ? `नमस्ते उम्मीदवार! ${subjectName} की मौखिक परीक्षा शुरू हो रही है। कृपया स्पष्ट बोलें।`
            : language === 'hinglish'
            ? `Welcome candidate! ${subjectName} ke liye oral viva start ho raha hai. Please answer clearly.`
            : `Welcome candidate! We are starting your oral viva exam for ${subjectName} covering ${scopeDesc}. Please answer clearly.`,
        question_number: 1,
        total_questions: totalQuestions,
        question_text:
          language === 'hindi'
            ? `${activeUnit ? activeUnit.name : subjectName} क्या होता है और इसका मुख्य उद्देश्य क्या है?`
            : language === 'hinglish'
            ? `${activeUnit ? activeUnit.name : subjectName} kya hota hai aur iska main use kya hai?`
            : `To start off, what is ${
                activeUnit ? activeUnit.name : subjectName
              }, and what is its main practical use?`,
        syllabus_topic_tested: activeUnit ? activeUnit.name : 'Core Concepts',
        expected_keywords: ['definition', 'working principle', 'practical application'],
      };
    }

    return successResponse(
      res,
      {
        session_id: `viva_${Date.now()}`,
        subject_name: subjectName,
        scope: scopeDesc,
        difficulty,
        greeting: resultJson.greeting,
        question_number: resultJson.question_number || 1,
        total_questions: Number(totalQuestions),
        question_text: resultJson.question_text,
        syllabus_topic_tested: resultJson.syllabus_topic_tested || '',
        expected_keywords: resultJson.expected_keywords || [],
      },
      'Viva session started'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ai/viva/respond
 * Process candidate's spoken response, evaluate score, and ask cross-question OR next question strictly grounded in Unit Syllabus
 */
const respondVivaTurn = async (req, res, next) => {
  try {
    const {
      apiKey,
      mode = 'viva', // 'viva' | 'placement'
      department,
      targetRole,
      roundType,
      experienceLevel,
      resumeText,
      resumeFileName,
      candidateName,
      interviewerName,
      subjectId,
      unitNumber = null,
      topic = null,
      difficulty = 'strict',
      language = 'english', // 'english' | 'hindi' | 'hinglish'
      questionNumber = 1,
      totalQuestions = 5,
      currentQuestionText,
      candidateSpokenAnswer,
      previousHistory = [],
      isCrossQuestion = false,
      model = 'openai/gpt-oss-120b',
    } = req.body;

    if (mode === 'placement') {
      return await handleRespondPlacementTurn(req, res, {
        apiKey,
        department,
        targetRole,
        roundType,
        experienceLevel,
        resumeText,
        resumeFileName,
        candidateName,
        interviewerName,
        difficulty,
        language,
        questionNumber,
        totalQuestions,
        currentQuestionText,
        candidateSpokenAnswer,
        previousHistory,
        isCrossQuestion,
        model,
      });
    }

    if (!apiKey) {
      return errorResponse(res, 'Groq API key required', 401);
    }

    if (!currentQuestionText || !candidateSpokenAnswer) {
      return errorResponse(res, 'Question and candidate answer are required', 400);
    }

    const { subjectName, subjectCode, scopeDesc, syllabusDetails, distinctTopics } =
      await buildVivaSyllabusContext(subjectId, unitNumber, topic);

    // Track all topics tested so far across previous turns
    const testedTopics = (previousHistory || [])
      .map((h) => h.topic)
      .filter((t) => t && typeof t === 'string' && t.trim().length > 0);

    const currentTopicFromClient = req.body.currentQuestionTopic || req.body.topic;
    if (currentTopicFromClient && !testedTopics.includes(currentTopicFromClient)) {
      testedTopics.push(currentTopicFromClient);
    }

    // Filter to find remaining UNTESTED topics
    const untestedTopics = distinctTopics.filter((candidate) => {
      const cNorm = candidate.toLowerCase().trim();
      return !testedTopics.some((tested) => {
        const tNorm = tested.toLowerCase().trim();
        return tNorm === cNorm || tNorm.includes(cNorm) || cNorm.includes(tNorm);
      });
    });

    // Select the next target topic from untested topics
    const nextTargetTopic =
      untestedTopics[0] ||
      distinctTopics[(Number(questionNumber)) % distinctTopics.length] ||
      'Applied Implementation & Concepts';

    const isLastQuestion =
      Number(questionNumber) >= Number(totalQuestions) && isCrossQuestion;
    const shouldCheckForFinal = Number(questionNumber) >= Number(totalQuestions);

    const prompt = `You are a university examiner conducting an official viva-voce examination for college students.
Examiner Persona: ${
      difficulty === 'strict'
        ? 'Strict but fair External Examiner: Grades accurately on conceptual depth, but speaks in SIMPLE, CLEAR, direct language without any pompous or hard words'
        : 'Friendly, supportive university professor who speaks in simple, encouraging everyday words'
    }

${getLanguageGuidance(language)}

SUBJECT: ${subjectName} ${subjectCode ? `(${subjectCode})` : ''}
EXAMINATION SCOPE: ${scopeDesc}

OFFICIAL PRESCRIBED SYLLABUS & TOPICS:
${syllabusDetails}

CURRENT EXAM STATE & TOPICS TESTED SO FAR:
- Question Number: ${questionNumber} of ${totalQuestions}
- Was this a follow-up/cross question: ${isCrossQuestion ? 'YES' : 'NO'}
- Current Topic Just Tested: "${currentTopicFromClient || 'Prescribed Concept'}"
- Examiner Asked: "${currentQuestionText}"
- Candidate Spoke (Voice Transcript): "${candidateSpokenAnswer}"
- Previous Questions Asked So Far:
  ${
    previousHistory
      .map(
        (h, i) =>
          `Q${i + 1} [Topic: ${h.topic || 'Concept'}]: "${h.question}" (Candidate Answer: "${h.answer?.substring(
            0,
            120
          )}...", Marks: ${h.marks}/5)`
      )
      .join('\n  ') || 'None'
  }

CRITICAL TOPIC DIVERSITY MANDATE (DO NOT REPEAT TOPICS):
- Topics already tested in this exam:
  ${testedTopics.map((t) => `  * ${t}`).join('\n') || 'None'}
- Available Untested Topics:
  ${untestedTopics.slice(0, 5).join(', ') || 'Alternative syllabus concepts'}

YOUR TASK:
1. Grade the candidate's answer for this question out of 5 marks (e.g. 4/5).
2. Formulate your spoken verbal reaction (~1-2 short sentences in SIMPLE, conversational words):
   - Mention what was correct in plain, friendly terms.
   - Point out what key detail or keyword was missed without using heavy or archaic words.
3. Formulate the IDEAL/MODEL VIVA ANSWER ("model_answer"):
   - Provide a clear, simple 1-2 sentence model answer using plain language that directly explains the concept with key technical terms. A student should be able to easily understand and remember it for their university exams!
4. DECIDE NEXT STEP:
   - CASE A (Cross-Question): If the answer was weak or incomplete AND this was NOT already a cross-question AND ${!shouldCheckForFinal}:
     Ask a simple, targeted follow-up question directly on the missing concept.
     Keep the question short, direct, and easy to understand (NO hard words).
     Set "is_cross_question": true, "is_final": false, "syllabus_topic_tested": "${currentTopicFromClient || 'Clarification'}".
   - CASE B (Next Question): If the answer was sufficient OR was already a cross-question, AND question_number < ${totalQuestions}:
     Advance to NEXT official viva question (Question ${Number(questionNumber) + 1}).
     CRITICAL: This next question MUST be strictly chosen from an UNTESTED topic in the prescribed syllabus!
     YOU MUST ASK ABOUT THIS NEW TOPIC: "${nextTargetTopic}"!
     DO NOT repeat any topic already tested (${testedTopics.join(', ') || 'previous concept'}).
     Keep the question short, direct, and simple!
     Set "is_cross_question": false, "is_final": false, "syllabus_topic_tested": "${nextTargetTopic}".
   - CASE C (Final Assessment): If question_number >= ${totalQuestions}:
     Complete the viva exam. Set "is_final": true, and generate the university Report Card in clear, simple language.

OUTPUT FORMAT (Respond with strictly valid JSON ONLY):
{
  "marks_awarded": number (between 0 and 5),
  "max_marks": 5,
  "verbal_feedback": "Short spoken response in simple, clear words explaining what was good & what was missed",
  "model_answer": "Concise 1-2 sentence ideal viva answer using simple, clear words with core technical terms",
  "missing_concept": "Key technical keyword or concept omitted by candidate",
  "is_cross_question": boolean,
  "is_final": boolean,
  "next_question_number": ${Number(questionNumber) + (isCrossQuestion ? 0 : 1)},
  "next_question_text": "Next simple spoken question or cross-question (null if is_final is true)",
  "syllabus_topic_tested": "${nextTargetTopic}",
  "report_card": { // ONLY IF is_final is true, otherwise null
    "overall_score": number, // out of total (e.g. 23)
    "max_possible_score": ${Number(totalQuestions) * 5},
    "grade": "string (e.g. Grade A - Distinction / Grade B - Solid / Grade C - Needs Practice)",
    "strengths": ["Strong area 1", "Strong area 2"],
    "weaknesses": ["Area to revise 1", "Area to revise 2"],
    "examiner_trap_questions": [
      "Common viva question 1 examiners ask on this unit",
      "Common viva question 2 examiners ask on this unit",
      "Common viva question 3 examiners ask on this unit"
    ],
    "verdict": "2-sentence overall evaluation of candidate's oral performance in clear, simple language"
  }
}`;

    const completion = await chatCompletion({
      apiKey,
      messages: [{ role: 'user', content: prompt }],
      model,
      temperature: 0.35,
      max_tokens: 1500,
    });

    let resultJson;
    try {
      const cleaned = completion.content.replace(/```json\n?|```/gi, '').trim();
      resultJson = JSON.parse(cleaned);
    } catch {
      resultJson = {
        marks_awarded: 3.5,
        max_marks: 5,
        verbal_feedback:
          'Good attempt! You covered the basics well, but make sure to mention the core working principle and give a quick example.',
        model_answer:
          'In simple terms, explain the exact definition, how it functions step-by-step, and state one clear real-world use case.',
        missing_concept: 'Key working principle and practical example',
        is_cross_question: false,
        is_final: shouldCheckForFinal,
        next_question_number: Number(questionNumber) + 1,
        next_question_text: shouldCheckForFinal
          ? null
          : language === 'hindi'
            ? `अब अगले विषय (${nextTargetTopic}) पर आते हैं: यह क्या होता है और इसका मुख्य उद्देश्य क्या है?`
            : language === 'hinglish'
              ? `Ab next topic (${nextTargetTopic}) par aate hain: yeh kya hota hai aur iska main use kya hai?`
              : `Moving to our next topic: ${nextTargetTopic}. Can you explain what it is and its practical application?`,
        syllabus_topic_tested: nextTargetTopic,
        report_card: shouldCheckForFinal
          ? {
              overall_score: Math.round(Number(totalQuestions) * 3.8),
              max_possible_score: Number(totalQuestions) * 5,
              grade: 'Grade A - University Ready',
              strengths: [
                'Clear spoken answers',
                'Good basic understanding of the prescribed syllabus',
              ],
              weaknesses: [
                'Remember to include key technical terms',
                'Practice giving short, direct examples',
              ],
              examiner_trap_questions: [
                'What is the main difference between these two operations?',
                'How does the system handle this step internally?',
                'Why do we prefer this method over the alternative?',
              ],
              verdict:
                'Good oral performance! The candidate explained the core concepts clearly in simple language.',
            }
          : null,
      };
    }

    // 1. Sanitize marks_awarded to be a clean, valid number between 0 and 5 (in 0.5 increments)
    let rawMarks = Number(resultJson.marks_awarded);
    if (isNaN(rawMarks) || rawMarks < 0) rawMarks = 0;
    if (rawMarks > 5) rawMarks = 5;
    resultJson.marks_awarded = Math.round(rawMarks * 2) / 2;
    resultJson.max_marks = 5;

    // 2. Mathematically calculate exact Viva Scorecard totals (Zero LLM addition hallucination)
    if (resultJson.report_card || resultJson.is_final) {
      const priorMarks = (previousHistory || []).map((h) => Number(h.marks) || 0);
      const totalScoreSum = priorMarks.reduce((sum, m) => sum + m, 0) + resultJson.marks_awarded;
      const accurateOverallScore = Number(totalScoreSum.toFixed(1));
      const totalTurnsCount = (previousHistory || []).length + 1;
      const accurateMaxScore = totalTurnsCount * 5;

      const percentage = Math.round((accurateOverallScore / accurateMaxScore) * 100);
      let accurateGrade = 'Grade A - Distinction';
      if (percentage >= 85) accurateGrade = 'Grade A+ (Distinction)';
      else if (percentage >= 75) accurateGrade = 'Grade A (First Class)';
      else if (percentage >= 60) accurateGrade = 'Grade B (Second Division)';
      else if (percentage >= 50) accurateGrade = 'Grade C (Satisfactory)';
      else accurateGrade = 'Grade D (Needs Practice)';

      if (!resultJson.report_card) {
        resultJson.report_card = {};
      }

      resultJson.report_card.overall_score = accurateOverallScore;
      resultJson.report_card.max_possible_score = accurateMaxScore;
      resultJson.report_card.grade = accurateGrade;
      resultJson.report_card.percentage = percentage;
    }

    return successResponse(res, resultJson, 'Viva turn evaluated');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startVivaSession,
  respondVivaTurn,
};
