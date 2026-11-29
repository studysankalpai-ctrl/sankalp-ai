import React from 'react';
import { FileText } from 'lucide-react';
import LegalDocumentLayout from '../components/common/LegalDocumentLayout';

const TERMS_SECTIONS = [
  {
    heading: 'Acceptance of Terms',
    paragraphs: [
      'By accessing or using SANKALP AI (website, mobile web interface, or installed PWA app), you agree to comply with these Terms & Conditions. If you do not agree with any part of these terms, please discontinue using the platform.',
    ],
  },
  {
    heading: 'Educational Purpose & Independent Platform Status',
    paragraphs: [
      'SANKALP AI is an autonomous AI-powered university examination preparation platform created to help students revise syllabi, explore past question papers, simulate oral viva exams, practice programming, and solve management case studies.',
      'Unless expressly indicated by your institution, SANKALP AI is an independent student productivity platform and is not an official grading authority or university examination board.',
    ],
  },
  {
    heading: 'AI-Generated Content & Accuracy Disclaimer',
    paragraphs: [
      'All model answers, 5-Year Final Paper predictions, topic priority scores, oral viva evaluations, mock test scores, Business War Room simulations, and study plans are generated using large language models and statistical heuristics as study aids.',
    ],
    bullets: [
      'Not Guaranteed Exam Questions: 5-Year Predictions and important topic probabilities highlight historical trends only and do not guarantee what will appear on upcoming university exam papers.',
      'Student Verification Required: AI models can occasionally produce incomplete steps, syntax variations, or approximations. Always cross-verify critical formulas, definitions, legal rules, and numerical derivations against prescribed textbooks and official university syllabi.',
      'Mock Test & Viva scores are practice feedback benchmarks and carry zero official academic credit.',
    ],
  },
  {
    heading: 'Bring Your Own API Key (Groq) Responsibilities',
    paragraphs: [
      'When connecting your personal Groq API key in Settings, you agree to abide by Groq’s acceptable use policies and rate limits (tokens per minute / requests per day). You are solely responsible for keeping your API key confidential and revoking it if compromised.',
    ],
  },
  {
    heading: 'Coding Practice Lab & Acceptable Conduct',
    paragraphs: [
      'The Coding Practice Lab and Business War Room are provided strictly for genuine educational practice. Users must not:',
    ],
    bullets: [
      'Execute malicious code, fork bombs, cryptocurrency miners, unauthorized network scanners, or resource-exhaustion loops in the compiler sandbox.',
      'Attempt to probe, bypass, or disrupt backend APIs, admin endpoints, or storage infrastructure.',
      'Upload unlawful, abusive, or copyrighted proprietary material outside authorized academic permissions.',
    ],
  },
  {
    heading: 'Academic Materials & Intellectual Property',
    paragraphs: [
      'The SANKALP AI software architecture, interface design, custom simulation logic, and curated workflows remain the intellectual property of the platform creator.',
      'Previous-year question papers, syllabus outlines, and textbook extracts indexed on the platform are made available strictly for non-commercial student learning and examination revision. If you are a copyright holder and believe any uploaded file should be updated or removed, email study.sankalp.ai@gmail.com for prompt resolution.',
    ],
  },
  {
    heading: 'Limitation of Liability & Browser Data Loss',
    paragraphs: [
      'SANKALP AI is provided on an "as is" and "as available" basis without warranties of uninterrupted uptime, error-free AI output, or examination outcomes.',
      'Because saved chats, notes, study plans, and test scores are stored locally in your browser (IndexedDB / localStorage), clearing browser data or switching devices may permanently erase local progress unless you manually back it up using Saved Notes -> Export JSON.',
    ],
  },
  {
    heading: 'Changes to Terms & Contact Information',
    paragraphs: [
      'We reserve the right to refine features, update academic modules, or revise these Terms & Conditions at any time. Continued use of SANKALP AI constitutes acceptance of the revised terms.',
      'For support, feedback, or copyright/legal notices, contact: study.sankalp.ai@gmail.com.',
    ],
  },
];

export default function TermsConditions() {
  return (
    <LegalDocumentLayout
      activeTab="terms"
      title="Terms & Conditions"
      subtitle="Usage guidelines, academic disclaimers, Coding Lab sandbox rules, and responsibilities for using SANKALP AI."
      lastUpdated="November 29, 2026"
      icon={FileText}
      sections={TERMS_SECTIONS}
    />
  );
}
