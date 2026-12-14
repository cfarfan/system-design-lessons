/* The site and its courses. Each course is a folder under courses/ (see CONTENT.md, "Adding a course").
 * Open a course with index.html?course=<id>; without ?course the first one opens. */
window.FR_SITE = {
  name: 'cfarfan.github.io',  // umbrella name, shown in the header, sidebar and tab title
  mark: 'CF',                 // two letters for the round logo
  home: 'https://cfarfan.github.io/',  // the landing's brand links here (all courses); leave out to link to this course's home
  // "Report a problem" opens a prefilled issue form here (.github/ISSUE_TEMPLATE/report-*.yml); leave out to hide it
  issues: 'https://github.com/cfarfan/system-design-lessons/issues/new',
  courses: [
    { id: 'sysdesign', name: 'System Design' },
  ],
};
