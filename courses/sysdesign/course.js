/* Course: System Design. Files in this folder:
 *   course.js          this file: settings for the engine
 *   ui.js              tab title, sidebar subtitle and course-home copy, per language
 *   roadmap.js         the 13 steps, their intros and reading lists (adapted from Grokking System Design, CC BY 4.0)
 *   lessons/stepNN.js  the lessons for step NN (English, the source; original)
 *   i18n/<lang>/       translations: roadmap.js and stepNN.js
 */
window.COURSE = {
  id: 'sysdesign',
  stepFiles: 13,                                  // lessons/step00.js .. step12.js
  translations: ['es', 'pt-BR', 'de', 'fr', 'it', 'nl', 'pl', 'tr', 'id', 'vi', 'el', 'uk', 'ru', 'ja'],                               // folders in i18n/; other languages fall back to English text
  color: '#7ee2a8',                               // the course's color: course home stripe, sidebar mark, its card on the hub
  stepIcons: ['target', 'memory', 'split', 'database', 'layers', 'scale', 'queue', 'shield', 'vote', 'file', 'zap', 'network', 'car'],
};
