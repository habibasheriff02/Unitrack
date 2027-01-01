
const $ = id => document.getElementById(id);

let subjects = JSON.parse(localStorage.getItem('unitrack_subjects') || '[]');
let tasks = JSON.parse(localStorage.getItem('unitrack_tasks') || '[]');

function save() {
  localStorage.setItem('unitrack_subjects', JSON.stringify(subjects));
  localStorage.setItem('unitrack_tasks', JSON.stringify(tasks));
  render();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[char]));
}

function render() {
  $('today').textContent = new Intl.DateTimeFormat('ar-EG', {
    dateStyle: 'full'
  }).format(new Date());

  $('subjectCount').textContent = subjects.length;
  $('lectureCount').textContent = subjects.reduce(
    (total, subject) => total + (subject.lectures || 0), 0
  );
  $('taskCount').textContent = tasks.filter(task => !task.done).length;

  $('subjectGrid').innerHTML = subjects.length
    ? subjects.map((subject, index) => `
      <article class="subject-card">
        <h3>${escapeHtml(subject.name)}</h3>
        <p>${escapeHtml(subject.desc || 'مادة دراسية')}</p>
        <button type="button" data-delete-subject="${index}">
          حذف المادة
        </button>
      </article>
    `).join('')
    : '<div class="empty">لسه مفيش مواد. ابدئي بإضافة أول مادة دراسية.</div>';

  $('taskList').innerHTML = tasks.length
    ? tasks.map((task, index) => `
      <div class="task-item ${task.done ? 'done' : ''}">
        <input type="checkbox" data-task="${index}" ${task.done ? 'checked' : ''}>
        <span>${escapeHtml(task.name)}</span>
        <small class="task-date">${escapeHtml(task.date || 'بدون موعد')}</small>
        <button type="button" data-delete-task="${index}">×</button>
      </div>
    `).join('')
    : '<div class="empty">مفيش مهام حالياً.</div>';
}

$('addSubject').addEventListener('click', () =>
  $('subjectDialog').showModal()
);

$('subjectForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('subjectName').value.trim();
  if (!name) return;

  subjects.push({
    name,
    desc: $('subjectDesc').value.trim(),
    lectures: 0
  });

  $('subjectDialog').close();
  event.target.reset();
  save();
});

$('addTask').addEventListener('click', () =>
  $('taskDialog').showModal()
);

$('taskForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('taskName').value.trim();
  if (!name) return;

  tasks.push({
    name,
    date: $('taskDate').value,
    done: false
  });

  $('taskDialog').close();
  event.target.reset();
  save();
});

document.addEventListener('click', event => {
  if (event.target.dataset.deleteSubject !== undefined) {
    subjects.splice(Number(event.target.dataset.deleteSubject), 1);
    save();
  }

  if (event.target.dataset.deleteTask !== undefined) {
    tasks.splice(Number(event.target.dataset.deleteTask), 1);
    save();
  }
});

document.addEventListener('change', event => {
  if (event.target.dataset.task !== undefined) {
    tasks[Number(event.target.dataset.task)].done = event.target.checked;
    save();
  }
});

$('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem(
    'unitrack_dark',
    document.body.classList.contains('dark') ? '1' : '0'
  );
});

if (localStorage.getItem('unitrack_dark') === '1') {
  document.body.classList.add('dark');
}

render();
