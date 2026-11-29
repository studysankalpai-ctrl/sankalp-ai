import { cLessons } from './cLessons.js';
import { cppLessons } from './cppLessons.js';
import { pythonLessons } from './pythonLessons.js';
import { javaLessons } from './javaLessons.js';
import { jsLessons } from './jsLessons.js';
import { tsLessons } from './tsLessons.js';

import { cExtraPracticeByLessonId } from './cPracticeExtra.js';
import { cppExtraPracticeByLessonId } from './cppPracticeExtra.js';
import { pythonExtraPracticeByLessonId } from './pythonPracticeExtra.js';
import { javaExtraPracticeByLessonId } from './javaPracticeExtra.js';
import { jsExtraPracticeByLessonId } from './jsPracticeExtra.js';
import { tsExtraPracticeByLessonId } from './tsPracticeExtra.js';

function mergePracticeExtras(lessons, extraMap) {
  return lessons.map((lesson) => ({
    ...lesson,
    practicePrograms: [
      ...(lesson.practicePrograms || []),
      ...(extraMap?.[lesson.id] || []),
    ],
  }));
}

export const CODING_LESSONS_BY_LANGUAGE = {
  c: {
    languageId: 'c',
    label: 'C (GCC 14)',
    trackTitle: 'C Programming Zero-to-Exam Track',
    lessons: mergePracticeExtras(cLessons, cExtraPracticeByLessonId),
  },
  cpp: {
    languageId: 'cpp',
    label: 'C++ (G++ 14)',
    trackTitle: 'C++ OOP & STL Complete Track',
    lessons: mergePracticeExtras(cppLessons, cppExtraPracticeByLessonId),
  },
  python: {
    languageId: 'python',
    label: 'Python 3',
    trackTitle: 'Python 3 Beginner-to-Practical Track',
    lessons: mergePracticeExtras(pythonLessons, pythonExtraPracticeByLessonId),
  },
  java: {
    languageId: 'java',
    label: 'Java (JDK 17)',
    trackTitle: 'Core Java & Collections Track',
    lessons: mergePracticeExtras(javaLessons, javaExtraPracticeByLessonId),
  },
  javascript: {
    languageId: 'javascript',
    label: 'JavaScript (Node 22)',
    trackTitle: 'Modern JavaScript ES6+ Track',
    lessons: mergePracticeExtras(jsLessons, jsExtraPracticeByLessonId),
  },
  typescript: {
    languageId: 'typescript',
    label: 'TypeScript (TS 5.6)',
    trackTitle: 'TypeScript Strong-Typing Track',
    lessons: mergePracticeExtras(tsLessons, tsExtraPracticeByLessonId),
  },
};

export function getLessonsForLanguage(languageId = 'c') {
  return CODING_LESSONS_BY_LANGUAGE[languageId] || CODING_LESSONS_BY_LANGUAGE.c;
}
