// Select page elements
const subjectsContainer = document.getElementById('subjectsContainer');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const resetBtn = document.getElementById('resetBtn');
const printBtn = document.getElementById('printBtn');
const themeToggle = document.getElementById('themeToggle');
const calculatorForm = document.getElementById('calculatorForm');
const resultsPanel = document.getElementById('resultsPanel');
const emptyState = document.getElementById('emptyState');
const resultsTableBody = document.getElementById('resultsTableBody');
const progressList = document.getElementById('progressList');
const marksChart = document.getElementById('marksChart');
const statusBadge = document.getElementById('statusBadge');

const totalResult = document.getElementById('totalResult');
const percentageResult = document.getElementById('percentageResult');
const averageResult = document.getElementById('averageResult');
const cgpaResult = document.getElementById('cgpaResult');
const gradeResult = document.getElementById('gradeResult');
const passFailResult = document.getElementById('passFailResult');
const remarkText = document.getElementById('remarkText');

let subjects = [];

// Save current data to local storage for a smoother experience
function saveState() {
  const payload = {
    subjects,
    theme: document.body.dataset.theme || 'light',
  };
  localStorage.setItem('studentMarksData', JSON.stringify(payload));
}

// Load saved subjects and preferred theme
function loadState() {
  const saved = localStorage.getItem('studentMarksData');
  if (!saved) {
    subjects = [
      { name: 'Mathematics', marks: 86 },
      { name: 'English', marks: 78 },
      { name: 'Science', marks: 90 },
      { name: 'History', marks: 74 },
    ];
    return;
  }

  try {
    const parsed = JSON.parse(saved);
    subjects = Array.isArray(parsed.subjects) && parsed.subjects.length
      ? parsed.subjects
      : [
          { name: 'Mathematics', marks: 86 },
          { name: 'English', marks: 78 },
          { name: 'Science', marks: 90 },
          { name: 'History', marks: 74 },
        ];
    setTheme(parsed.theme === 'dark' ? 'dark' : 'light');
  } catch (error) {
    subjects = [
      { name: 'Mathematics', marks: 86 },
      { name: 'English', marks: 78 },
      { name: 'Science', marks: 90 },
      { name: 'History', marks: 74 },
    ];
  }
}

// Toggle light and dark themes
function setTheme(theme) {
  document.body.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
  saveState();
}

// Grade logic based on marks
function getGrade(marks) {
  if (marks >= 90) return { label: 'A+', gradePoint: 4.0, className: 'excellent' };
  if (marks >= 80) return { label: 'A', gradePoint: 3.7, className: 'good' };
  if (marks >= 70) return { label: 'B+', gradePoint: 3.3, className: 'good' };
  if (marks >= 60) return { label: 'B', gradePoint: 3.0, className: 'average' };
  if (marks >= 50) return { label: 'C', gradePoint: 2.5, className: 'average' };
  if (marks >= 40) return { label: 'D', gradePoint: 2.0, className: 'average' };
  return { label: 'F', gradePoint: 0.0, className: 'poor' };
}

// Create a helpful remark based on performance
function getRemark(average) {
  if (average >= 90) return 'Excellent work! You are performing at a top level and showing strong academic consistency.';
  if (average >= 80) return 'Great performance. You are doing very well and are on track for excellent results.';
  if (average >= 70) return 'Good job. Your results are strong and show steady progress.';
  if (average >= 60) return 'Fair performance. A little more consistency will push your results higher.';
  if (average >= 40) return 'You are passing, but more effort and practice will improve your overall outcomes.';
  return 'This result needs improvement. Focus on revision and regular study habits.';
}

// Build a single subject row in the form
function createSubjectRow(subject, index) {
  const row = document.createElement('div');
  row.className = 'subject-row';
  row.innerHTML = `
    <div class="field-group">
      <label for="subject-${index}">Subject Name</label>
      <input id="subject-${index}" type="text" data-field="name" placeholder="e.g. Mathematics" value="${subject.name || ''}" />
    </div>
    <div class="field-group">
      <label for="marks-${index}">Marks (0-100)</label>
      <input id="marks-${index}" type="number" data-field="marks" min="0" max="100" step="1" placeholder="85" value="${subject.marks ?? ''}" />
    </div>
    <button type="button" class="btn btn-danger remove-btn">Remove</button>
  `;

  const nameInput = row.querySelector('[data-field="name"]');
  const marksInput = row.querySelector('[data-field="marks"]');
  const removeBtn = row.querySelector('.remove-btn');

  nameInput.addEventListener('input', () => {
    subjects[index].name = nameInput.value.trim();
    saveState();
  });

  marksInput.addEventListener('input', () => {
    const value = marksInput.value.trim();
    subjects[index].marks = value === '' ? '' : Number(value);
    saveState();
  });

  removeBtn.addEventListener('click', () => {
    if (subjects.length === 1) {
      return;
    }
    subjects.splice(index, 1);
    renderSubjects();
    saveState();
  });

  if (subjects.length === 1) {
    removeBtn.disabled = true;
    removeBtn.classList.add('disabled');
  }

  return row;
}

// Render all subject rows
function renderSubjects() {
  subjectsContainer.innerHTML = '';
  subjects.forEach((subject, index) => {
    subjectsContainer.appendChild(createSubjectRow(subject, index));
  });
}

// Add a new blank subject row
function addSubject(name = '', marks = '') {
  subjects.push({ name, marks });
  renderSubjects();
  saveState();
}

// Reset form to a sample set of subjects
function resetSubjects() {
  subjects = [
    { name: 'Mathematics', marks: 86 },
    { name: 'English', marks: 78 },
    { name: 'Science', marks: 90 },
    { name: 'History', marks: 74 },
  ];
  renderSubjects();
  saveState();
  resultsPanel.classList.add('hidden');
  emptyState.classList.remove('hidden');
  statusBadge.textContent = 'Ready';
  statusBadge.className = 'status-badge neutral';
}

// Render the results summary and charts
function renderResults(results) {
  const totalMarks = results.total;
  const average = results.average;
  const percentage = results.percentage;
  const cgpa = results.cgpa;
  const overallGrade = results.overallGrade;
  const passStatus = results.passStatus;
  const remark = results.remark;

  totalResult.textContent = `${totalMarks}/${results.maxMarks}`;
  percentageResult.textContent = `${percentage.toFixed(1)}%`;
  averageResult.textContent = average.toFixed(2);
  cgpaResult.textContent = cgpa.toFixed(2);
  gradeResult.textContent = overallGrade.label;
  gradeResult.className = `grade-pill ${overallGrade.className}`;

  passFailResult.textContent = passStatus ? 'Pass' : 'Fail';
  passFailResult.style.color = passStatus ? 'var(--accent)' : 'var(--danger)';

  statusBadge.textContent = passStatus ? 'Pass' : 'Fail';
  statusBadge.className = `status-badge ${passStatus ? 'pass' : 'fail'}`;
  remarkText.textContent = remark;

  resultsTableBody.innerHTML = results.subjects
    .map((subject) => `
      <tr>
        <td>${subject.name}</td>
        <td>${subject.marks}</td>
        <td><span class="grade-pill ${subject.className}">${subject.grade}</span></td>
        <td>${subject.gradePoint.toFixed(1)}</td>
      </tr>
    `)
    .join('');

  progressList.innerHTML = results.subjects
    .map((subject) => `
      <div class="progress-card">
        <div class="progress-head">
          <span>${subject.name}</span>
          <strong>${subject.marks}/100</strong>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${subject.className}" style="width: ${subject.marks}%"></div>
        </div>
        <div class="progress-meta">
          <span>${subject.grade}</span>
          <span>${subject.gradePoint.toFixed(1)} GP</span>
        </div>
      </div>
    `)
    .join('');

  renderChart(results.subjects);
  resultsPanel.classList.remove('hidden');
  emptyState.classList.add('hidden');
}

// Draw a simple SVG chart for the subject marks
function renderChart(subjectsData) {
  const width = 360;
  const height = 190;
  const chartHeight = 120;
  const maxValue = 100;
  const barWidth = 36;
  const gap = 18;
  const startX = 28;

  const bars = subjectsData
    .map((subject, index) => {
      const x = startX + index * (barWidth + gap);
      const barHeight = (subject.marks / maxValue) * chartHeight;
      const y = height - 35 - barHeight;
      return `
        <g>
          <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="8" fill="${subject.color}" />
          <text x="${x + barWidth / 2}" y="${height - 12}" text-anchor="middle" font-size="10" fill="currentColor">${subject.name}</text>
          <text x="${x + barWidth / 2}" y="${y - 6}" text-anchor="middle" font-size="10" fill="currentColor">${subject.marks}</text>
        </g>
      `;
    })
    .join('');

  marksChart.innerHTML = `
    <line x1="20" y1="${height - 35}" x2="${width - 20}" y2="${height - 35}" stroke="currentColor" stroke-opacity="0.25" />
    <line x1="20" y1="${height - 35 - chartHeight}" x2="20" y2="${height - 35}" stroke="currentColor" stroke-opacity="0.25" />
    ${bars}
  `;
}

// Handle form submission and calculate the results
calculatorForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const cleanedSubjects = subjects
    .map((subject) => ({
      name: (subject.name || '').trim(),
      marks: Number(subject.marks),
    }))
    .filter((subject) => subject.name);

  if (!cleanedSubjects.length) {
    alert('Please add at least one subject.');
    return;
  }

  const invalidSubject = cleanedSubjects.find((subject) => Number.isNaN(subject.marks) || subject.marks < 0 || subject.marks > 100);
  if (invalidSubject) {
    alert('Please enter valid marks between 0 and 100 for every subject.');
    return;
  }

  const total = cleanedSubjects.reduce((sum, subject) => sum + subject.marks, 0);
  const average = total / cleanedSubjects.length;
  const percentage = average;
  const subjectResults = cleanedSubjects.map((subject) => {
    const gradeInfo = getGrade(subject.marks);
    return {
      ...subject,
      grade: gradeInfo.label,
      gradePoint: gradeInfo.gradePoint,
      className: gradeInfo.className,
      color: gradeInfo.className === 'excellent' ? '#16a34a' : gradeInfo.className === 'good' ? '#0ea5e9' : gradeInfo.className === 'average' ? '#f59e0b' : '#ef4444',
    };
  });

  const cgpa = subjectResults.reduce((sum, subject) => sum + subject.gradePoint, 0) / subjectResults.length;
  const passStatus = average >= 40 && subjectResults.every((subject) => subject.marks >= 40);

  renderResults({
    total,
    maxMarks: cleanedSubjects.length * 100,
    average,
    percentage,
    cgpa,
    overallGrade: getGrade(average),
    passStatus,
    remark: getRemark(average),
    subjects: subjectResults,
  });
  saveState();
});

// Buttons and theme controls
addSubjectBtn.addEventListener('click', () => addSubject('', ''));
resetBtn.addEventListener('click', resetSubjects);
themeToggle.addEventListener('click', () => {
  const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
});
printBtn.addEventListener('click', () => window.print());

// Initialize the page
loadState();
renderSubjects();
if (subjects.length) {
  resultsPanel.classList.add('hidden');
  emptyState.classList.remove('hidden');
}
