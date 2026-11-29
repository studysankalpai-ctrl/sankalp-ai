import React from 'react';
import { ShieldCheck } from 'lucide-react';
import LegalDocumentLayout from '../components/common/LegalDocumentLayout';

const PRIVACY_SECTIONS = [
  {
    heading: 'Overview & Zero-Registration Architecture',
    paragraphs: [
      'SANKALP AI ("Platform", "we", "our") is built specifically for university examination preparation (including MCA and MBA curricula at St. John’s College, Agra). We respect student privacy and follow a minimal-data, privacy-first design.',
      'Students do not need to create an account, register an email address, verify a phone number, or submit personal profile details to browse syllabi, read prescribed textbooks, practice past papers, or use AI study tools.',
    ],
  },
  {
    heading: 'Information Stored Locally on Your Device',
    paragraphs: [
      'Most of your personal study activity never leaves your own device. SANKALP AI relies on your browser’s localStorage and IndexedDB storage to keep your study workspace fast and private:',
    ],
    bullets: [
      'AI Exam Mentor chat histories and cached subject explanations (stored per subject in IndexedDB).',
      'Quick Revision notes, flashcards, saved questions, bookmarked AI answers, and mock test scorecards.',
      'Your Study Planner timetable and task completion checkboxes.',
      'Selected Course, Semester, Subject, Theme preference (Light/Dark/System), and an anonymous Coding Lab progress token (e.g., sankalp_student_id) so saved code drafts persist across sessions without tracking your personal identity.',
    ],
  },
  {
    heading: 'Bring Your Own Groq API Key (BYOK)',
    paragraphs: [
      'To power AI Exam Mentor, AI Oral Viva Room, Business War Room, Timed Mock Tests, and AI Coding Assistant, you provide your personal Groq API key inside Settings.',
    ],
    bullets: [
      'Session-Only Handling: Your Groq API key is stored only in your browser storage (sessionStorage / localStorage) on your device. SANKALP AI never persists your API key in MongoDB or server application logs.',
      'Third-Party Inference: When you send a prompt or submit an answer for AI evaluation, your question text, selected syllabus/book context, and API key are relayed securely over HTTPS to Groq’s inference API to generate the response.',
      'Avoid entering sensitive personal secrets, financial details, or passwords inside AI chat prompts.',
    ],
  },
  {
    heading: 'Voice, Microphone & Speech Features',
    paragraphs: [
      'The AI Oral Viva Room and Business War Room voice dictation feature use your browser’s built-in Web Speech API (SpeechRecognition and SpeechSynthesis) only when you explicitly tap the microphone or speaker buttons.',
      'SANKALP AI does not record, archive, or upload raw audio streams to our servers. Speech-to-text transcripts are processed transiently to evaluate your spoken viva answers.',
    ],
  },
  {
    heading: 'Coding Lab & Server Technical Logs',
    paragraphs: [
      'When you compile or execute code in the Coding Practice Lab, your source code and standard input are transmitted to the server execution sandbox solely to compile, run, and return terminal output or test-case verification results.',
      'Basic technical server metrics (such as API timestamps and non-identifying error diagnostics) may be temporarily processed in server memory to protect stability and prevent abuse.',
    ],
  },
  {
    heading: 'Prescribed Textbooks, Past Papers & External Storage',
    paragraphs: [
      'Academic PDFs, syllabi, and past examination papers accessible in the Digital Library are hosted securely on cloud/database infrastructure (MongoDB GridFS and Cloudinary CDN) for fast viewing and offline access.',
      'If installed as a Progressive Web App (PWA), static interface assets are cached locally by the Service Worker for faster app startup.',
    ],
  },
  {
    heading: 'Your Data Control & Right to Erase',
    paragraphs: [
      'Because your study history, chats, and credentials reside directly in your browser storage, you have complete control at all times:',
    ],
    bullets: [
      'Clear AI Response Cache anytime from Settings -> Clear Offline Cache.',
      'Remove your Groq API Key immediately from Settings -> Remove Key.',
      'Export or permanently wipe saved questions, bookmarked notes, and test results from Saved Notes -> Export / Clear All Data.',
    ],
  },
  {
    heading: 'Policy Updates & Contact',
    paragraphs: [
      'We may update this Privacy Policy periodically as new student modules are released. Any revisions take effect immediately upon publication on this page with an updated effective date.',
      'For privacy questions, data removal requests, or academic content inquiries, contact us at study.sankalp.ai@gmail.com.',
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalDocumentLayout
      activeTab="privacy"
      title="Privacy Policy"
      subtitle="How SANKALP AI handles your study notes, AI API keys, voice inputs, and device storage — with zero student tracking or forced sign-ups."
      lastUpdated="November 29, 2026"
      icon={ShieldCheck}
      sections={PRIVACY_SECTIONS}
    />
  );
}
