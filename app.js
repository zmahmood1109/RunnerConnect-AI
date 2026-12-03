import { categories, checklistNames, federalSources, housingOptions, interests, levels, onCampusWork, primaryPrompts, stages, statuses } from './data.js';
import { campusOptions, csuDirectory, defaultCampusId, getCampus } from './campuses.js';
import { campusContent } from './campus-content.js';
import { icon } from './icons.js';
import { appliesToStatus, checklistTasks, defaultChecklist, hasProfile, normalizeProfile, recommendedResources, recommendedTasks, stagePlan } from './journey.js';

const main = document.querySelector('main');
const nav = document.querySelector('#nav');
const sidebar = document.querySelector('#sidebar');
const menu = document.querySelector('#nav-toggle');
const notice = document.querySelector('#notice');
const storageKey = 'runnerconnect.progress.v1';
const routes = {
  dashboard: ['Home', 'dashboard'],
  checklist: ['My Journey', 'checklist'],
  chat: ['AI Assistant', 'spark'],
  immigration: ['Immigration and Visa', 'globe'],
  academics: ['Academics', 'book'],
  housing: ['Housing and Transportation', 'home'],
  finances: ['Finances', 'wallet'],
  career: ['Career and Employment', 'briefcase'],
  'on-campus-work': ['On-Campus Work', 'briefcase'],
  campus: ['Campus Life', 'users'],
  resources: ['Resource Directory', 'search'],
  dates: ['Important Dates', 'calendar'],
  updates: ['Updates', 'bell'],
  advisor: ['Talk to Advisor', 'mail'],
  support: ['About & support', 'info']
};

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

const saved = readSaved();
const campusStates = saved.campuses && typeof saved.campuses === 'object' ? {...saved.campuses} : {[defaultCampusId]:saved};
let campus = getCampus(saved.campusId);
let profile, completed, reviewed, content;

function loadCampusState(fallbackProfile) {
  const state = campusStates[campus.id] ?? {};
  profile = normalizeProfile(state.profile ?? fallbackProfile);
  completed = new Set(Array.isArray(state.completed) ? state.completed : []);
  reviewed = state.reviewed && typeof state.reviewed === 'object' ? {...state.reviewed} : {};
  content = campusContent(campus.id, profile.status);
}
loadCampusState();

const messages = [];
let currentRoute = '';
let pending = false;
let configured = false;
let draft = '';
let error = '';
let chatVersion = 0;
let filterCategory = 'All';
let search = '';
let taskTopic = 'All tasks';
let taskGroup = defaultChecklist(profile);
let updateFilter = 'All updates';
let showAllStatuses = false;
let guideFilter = ['F-1', 'J-1'].includes(profile.status) ? profile.status : 'All statuses';
let datesFilter = 'All audiences';

function rememberCampus() {
  campusStates[campus.id] = {completed:[...completed], reviewed, profile};
}

function save() {
  try {
    rememberCampus();
    localStorage.setItem(storageKey, JSON.stringify({campusId:campus.id, campuses:campusStates}));
    return true;
  } catch {
    return false;
  }
}

function resetViewsForCampus() {
  taskGroup = defaultChecklist(profile);
  taskTopic = 'All tasks';
  guideFilter = ['F-1','J-1'].includes(profile.status) ? profile.status : 'All statuses';
  updateFilter = 'All updates';
  showAllStatuses = false;
  datesFilter = 'All audiences';
  filterCategory = 'All';
  search = '';
}

function changeCampus(id) {
  const next = getCampus(id);
  if (campus.id === next.id) return;
  rememberCampus();
  const previousProfile = profile;
  campus = next;
  loadCampusState(previousProfile);
  resetViewsForCampus();
  chatVersion++;
  messages.length = 0;
  pending = false;
  draft = '';
  error = '';
}

let toastTimer;
function toast(message) {
  notice.textContent = message;
  notice.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => notice.classList.remove('visible'), 3500);
}

function announceChange(message) {
  toast(save() ? message : message + ' Your browser could not save this change for next time.');
}

function external(url, label, className = 'text-link') {
  return '<a class="' + className + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + icon('external') + '</a>';
}

function campusSelect(id, selected) {
  return '<select id="' + id + '" name="campus">' + campusOptions.map(option =>
    '<option value="' + option.id + '"' + (option.id === selected ? ' selected' : '') + '>' +
    (option.parent ? 'Cal Poly Maritime Academy (Solano)' : option.name) + '</option>').join('') + '</select>';
}

function applies(scope) {
  return appliesToStatus(scope, profile.status);
}

function relevantUpdates() {
  return content.updates.filter(update => applies(update.scope) && (update.scope !== 'Undergraduate' || profile.level !== 'Graduate'));
}

function newCount() {
  return relevantUpdates().filter(update => !reviewed[update.id]).length;
}

function updateChrome() {
  const count = newCount();
  const navLink = id => {
    const [label, glyph] = routes[id];
    return '<a href="#' + id + '"' + (currentRoute === id ? ' aria-current="page"' : '') + '>' + icon(glyph) + '<span>' + label + '</span>' +
      (id === 'updates' && count ? '<span class="nav-count" aria-label="' + count + ' unreviewed updates">' + count + '</span>' : '') + '</a>';
  };
  nav.innerHTML = '<p class="nav-label">WORKSPACE</p>' + ['dashboard','checklist','chat','updates'].map(navLink).join('') +
    '<p class="nav-label second-label">STUDENT RESOURCES</p>' + ['immigration','academics','housing','finances','career','on-campus-work','campus','resources','dates'].map(navLink).join('');
  document.querySelector('#side-help').innerHTML = '<a href="#advisor"' + (currentRoute === 'advisor' ? ' aria-current="page"' : '') + '>' + icon('mail') + ' Talk to Advisor' + icon('arrow') + '</a>';
  document.querySelector('#breadcrumb').textContent = routes[currentRoute][0];
  document.querySelector('#top-actions').innerHTML =
    '<label class="campus-control" for="active-campus">' + icon('pin') + '<span class="sr-only">Active CSU campus</span>' +
    campusSelect('active-campus', campus.id) + '</label>' +
    '<a href="#updates" class="top-bell" aria-label="Updates, ' + count + ' unreviewed">' + icon('bell') + (count ? '<i></i>' : '') + '</a>' +
    '<a class="button small top-advisor" href="#advisor" aria-label="Talk to Advisor">' + icon('mail') + '<span>Talk to Advisor</span></a>';
}

function pageHeader(title, detail, right = '') {
  return '<div class="page-header"><div><h1>' + title + '</h1><p>' + detail + '</p></div>' + right + '</div>';
}

function progressMarkup(list) {
  const done = list.filter(task => completed.has(task.id)).length;
  const percent = list.length ? Math.round(done / list.length * 100) : 0;
  return '<div class="progress-label"><span>' + done + ' of ' + list.length + ' complete</span><strong>' + percent + '%</strong></div>' +
    '<progress aria-label="Checklist progress" max="100" value="' + percent + '">' + percent + '%</progress>';
}

function taskRow(task, preview = false) {
  return '<div class="task-row ' + (preview ? 'compact' : '') + '"><label><input type="checkbox" data-task="' + task.id + '"' +
    (completed.has(task.id) ? ' checked' : '') + '><span><strong>' + task.title + '</strong>' +
    (preview ? '' : '<small>' + task.detail + '</small>') + '</span></label>' +
    (preview ? '' : '<div class="task-meta">' + (task.scope ? '<span class="tag">' + task.scope + '</span>' : '') +
      (task.optional ? '<span class="tag">If applicable</span>' : '') + external(task.url, 'Official guidance') + '</div>') + '</div>';
}

const resourceAccents = {plane:'blue', globe:'lilac', home:'amber', heart:'green', shield:'blue', book:'blue', briefcase:'amber', users:'lilac', map:'green', pin:'amber', wallet:'green', calendar:'blue', info:'lilac'};
const stageLabel = value => value === 'Exploring CSUB' ? 'Exploring ' + (campus.short ?? campus.name) : value;

function tile(resource, compact = false) {
  return '<a class="tile" href="' + resource.url + '" target="_blank" rel="noopener noreferrer">' +
    '<span class="tile-top"><span class="glyph ' + resourceAccents[resource.icon] + '">' + icon(resource.icon) + '</span>' + icon('external', 'tile-arrow') + '</span>' +
    '<h3>' + resource.title + '</h3><p>' + resource.description + '</p>' +
    (compact ? '' : '<span class="tile-source">' + resource.source + '</span>') + '</a>';
}

function promptButtons() {
  return '<div class="prompts">' + primaryPrompts.map((prompt, i) =>
    '<button type="button" class="prompt" data-prompt="' + i + '">' + icon(prompt.icon) + prompt.label + '</button>').join('') + '</div>';
}

function chatForm() {
  return '<form class="composer" data-chat><label class="sr-only" for="question">Your question</label>' +
    '<input id="question" name="question" type="text" maxlength="500" autocomplete="off" placeholder="Ask about visas, arrivals, or campus life…" required>' +
    '<button type="submit" class="send" aria-label="Send question">' + icon('send') + '</button></form>';
}

function updateRow(update, compact = false) {
  const isReviewed = Boolean(reviewed[update.id]);
  const reviewDate = isReviewed ? new Date(reviewed[update.id]) : null;
  const reviewedOn = reviewDate && Number.isFinite(reviewDate.valueOf())
    ? '<time class="review-date" datetime="' + reviewDate.toISOString() + '">' + new Intl.DateTimeFormat('en-US', {dateStyle:'medium'}).format(reviewDate) + '</time>' : '';
  return '<article class="update-row' + (compact ? ' compact-update' : '') + '"><div class="glyph ' + (isReviewed ? 'green' : 'amber') + '">' + icon(isReviewed ? 'check' : 'bell') + '</div>' +
    '<div class="update-content"><div class="update-meta"><span>' + update.type + '</span><span aria-hidden="true">·</span><span>' + update.scope + '</span>' +
    (update.date || !compact ? '<span aria-hidden="true">·</span><span>' + (update.date ?? update.stage) + '</span>' : '') + '</div><h3>' + update.title + '</h3>' +
    (compact ? '' : '<p>' + update.summary + '</p>' + external(update.url, update.source)) + '</div>' +
    '<div class="update-actions"><span class="badge ' + (isReviewed ? 'reviewed' : 'unread') + '">' + (isReviewed ? 'Reviewed' : 'Not reviewed') + '</span>' +
    (compact ? '' : reviewedOn + '<button type="button" class="button small" data-review="' + update.id + '">' + (isReviewed ? 'Mark not reviewed' : 'Mark as reviewed') + '</button>') +
    '</div></article>';
}

function dashboardTasks() {
  const list = checklistTasks(defaultChecklist(profile), profile, content);
  const remaining = recommendedTasks(profile, completed, content);
  const sample = [...remaining, ...list.filter(task => completed.has(task.id))].slice(0, 3);
  return '<div id="preview-progress">' + progressMarkup(list) + '</div><div class="preview-tasks">' + sample.map(task => taskRow(task, true)).join('') + '</div>';
}

function dashboardJourney() {
  const plan = stagePlan(profile);
  if (!hasProfile(profile)) {
    return '<section class="panel journey-banner"><span class="glyph blue">' + icon('sliders') + '</span><div><h2>Personalize your dashboard</h2><p>Choose your campus, stage, and interests to get relevant tasks and resources.</p></div>' +
      '<button class="button blue-button" type="button" data-profile>Get started ' + icon('arrow') + '</button></section>';
  }

  return '<section class="panel journey-banner"><span class="glyph blue">' + icon('map') + '</span><div><h2>Your next steps <span class="tag">' + stageLabel(profile.stage) + '</span></h2><p>' + plan.next + '</p>' +
    '<a class="text-link" href="#' + plan.route + '">' + plan.action + ' ' + icon('arrow') + '</a></div>' +
    '<button class="button" type="button" data-profile>' + icon('sliders') + ' Edit my journey</button></section>';
}

function dashboard() {
  const count = newCount();
  const updatesPreview = relevantUpdates();
  const update = updatesPreview.find(item => item.stage === profile.stage && !reviewed[item.id]) ??
    updatesPreview.find(item => !reviewed[item.id]) ?? updatesPreview[0];
  return '<section class="hero" aria-labelledby="welcome"><div class="hero-copy"><div class="hero-kicker">' + icon('globe') + ' INTERNATIONAL STUDENT COMPANION</div>' +
    '<h1 id="welcome">Ready to start your <span>journey at ' + (campus.short ?? campus.name) + '?</span></h1>' +
    '<p>From Admission to Graduation, let RunnerConnect help you navigate</p>' +
    '<div class="hero-actions"><a class="button gold" href="#advisor">' + icon('mail') + ' Talk to Advisor' + icon('arrow') + '</a><a class="button ghost" href="#chat">' + icon('spark') + ' Ask RunnerConnect</a></div></div>' +
    '<div class="hero-art"><img src="/assets/california-flag.jpg" width="1980" height="1280" alt="California state flag">' +
    '<div class="hero-place">' + icon('pin') + ' ' + campus.location.toUpperCase() + '</div></div></section>' + dashboardJourney() +
    '<div class="dashboard-grid"><section class="panel assistant-panel"><div class="panel-heading"><div class="glyph blue">' + icon('spark') + '</div><div><h2>Ask RunnerConnect</h2><p>Find answers with links to official guidance.</p></div></div>' +
    chatForm() + promptButtons() + '</section>' +
    '<section class="panel checklist-panel"><div class="panel-heading"><div class="glyph amber">' + icon('checklist') + '</div><div><h2>My checklist</h2><p>' + defaultChecklist(profile) + '</p></div>' +
    '<a class="inline-icon" href="#checklist" aria-label="Open My Journey and checklist">' + icon('arrow') + '</a></div><div id="task-preview">' + dashboardTasks() + '</div></section></div>' +
    '<section class="section-block"><div class="section-heading"><div><h2>Updates to review' + (count ? ' <span class="badge unread">' + count + ' unreviewed</span>' : '') + '</h2><p>Keep track of the guidance you’ve acknowledged.</p></div><a class="text-link" href="#updates">View all updates ' + icon('arrow') + '</a></div>' +
    '<div class="panel update-preview">' + updateRow(update, true) + '</div></section>' +
    '<section class="section-block"><div class="section-heading"><div><h2>' + (hasProfile(profile) ? 'Recommended resources' : 'Explore campus resources') + '</h2><p>' +
    (hasProfile(profile) ? 'Based on your journey settings and interests.' : 'Find what you need to settle in and get involved.') + '</p></div><a class="text-link" href="#resources">All resources ' + icon('arrow') + '</a></div>' +
    '<div class="tile-grid dashboard-tiles">' + recommendedResources(hasProfile(profile) ? profile : normalizeProfile(), content).map(resource => tile(resource, true)).join('') + '</div></section>';
}

function filters(values, selected, attr) {
  return '<div class="filters">' + values.map(value => '<button type="button" class="filter" data-' + attr + '="' + value + '" aria-pressed="' + (value === selected) + '">' + value + '</button>').join('') + '</div>';
}

function immigrationPage() {
  const entries = content.immigration.filter(item => guideFilter === 'All statuses' || item.scope === guideFilter);
  return pageHeader('Immigration and Visa', 'Find official guidance on student status, international travel, and work authorization.',
    '<a class="button blue-button" href="#checklist">' + icon('checklist') + ' My checklist</a>') +
    '<div class="callout">' + icon('info') + '<p>Confirm case-specific requirements with your campus designated school official (DSO) or the J-1 sponsor listed on your DS-2019. <a href="#advisor">Talk to an advisor</a>.</p></div>' +
    '<div class="panel source-bar">' + external(content.checkin, campus.name + ' check-in and arrival') +
     external(federalSources.i94, 'CBP · I-94 portal') + external(federalSources.i94Help, 'CBP · I-94 help') +
     external(federalSources.studentVisa, 'U.S. Department of State · Student visas') + '</div>' +
    filters(['All statuses', 'F-1', 'J-1'], guideFilter, 'guide') +
    '<div class="guide-grid">' + entries.map(item => '<article class="panel guide-card"><div class="tile-top"><span class="glyph ' + resourceAccents[item.icon] + '">' + icon(item.icon) + '</span><span class="tag">' + item.scope + '</span></div>' +
    '<h2>' + item.title + '</h2><p>' + item.description + '</p>' + external(item.url, item.source) + '</article>').join('') + '</div>';
}

function filteredTasks() {
  return checklistTasks(taskGroup, profile, content).filter(task => taskTopic === 'All tasks' || taskTopic === task.topic);
}

function checklistGroup() {
  const list = filteredTasks();
  return list.length ? '<section class="panel task-group"><h2>' + taskGroup + '</h2>' + list.map(task => taskRow(task)).join('') + '</section>'
    : '<div class="panel empty"><h2>No tasks in this view</h2><p>Try another checklist or show all task types.</p></div>';
}

function checklistPage() {
  const context = [stageLabel(profile.stage), profile.status !== 'Not selected' ? profile.status : '', profile.level, profile.housing].filter(Boolean).map(value => '<span class="tag">' + value + '</span>').join('');
  return pageHeader('My Journey', 'Track your immigration and campus tasks from application through graduation.',
    '<button class="button" type="button" data-profile>' + icon('sliders') + (hasProfile(profile) ? ' Edit my journey' : ' Set up my journey') + '</button>') +
    (context ? '<div class="journey-tags" aria-label="Your journey settings">' + context + '</div>' : '') +
    '<div class="checklist-switch" role="group" aria-label="Student checklists">' + checklistNames.map(group => '<button type="button" data-group="' + group + '" aria-pressed="' + (group === taskGroup) +
      '">' + icon('checklist') + group + '</button>').join('') + '</div>' +
    '<section class="panel checklist-overview"><div><h2>Progress for this view</h2><p>Statuses and completion are saved in this browser.</p></div><div id="check-progress">' +
    progressMarkup(filteredTasks()) + '</div></section>' +
    filters(['All tasks', 'Immigration', 'Campus'], taskTopic, 'topic') +
    '<div id="task-list">' + checklistGroup() + '</div>';
}

function updatePage() {
  const visible = showAllStatuses ? content.updates : relevantUpdates();
  const filtered = visible.filter(item => updateFilter === 'All updates' || (updateFilter === 'Reviewed') === Boolean(reviewed[item.id]));
  const count = visible.filter(item => !reviewed[item.id]).length;
  return pageHeader('Updates', 'Review immigration and arrival reminders for ' + campus.name + ' and from federal sources.') +
    '<div class="callout">' + icon('bell') + '<p><strong>' + count + ' of ' + visible.length + ' updates awaiting review.</strong> This list is curated. Check your university email and the linked sources for new notices and deadlines.</p></div>' +
    '<div class="list-tools">' + filters(['All updates', 'Not reviewed', 'Reviewed'], updateFilter, 'updates') +
    (relevantUpdates().length < content.updates.length ? '<label class="simple-check"><input type="checkbox" id="all-statuses"' + (showAllStatuses ? ' checked' : '') + '> Show all audiences</label>' : '') +
    '</div>' +
    (filtered.length ? '<div class="panel update-list">' + filtered.map(item => updateRow(item)).join('') + '</div>'
      : '<div class="panel empty"><h2>No ' + updateFilter.toLowerCase() + ' items</h2><p>Choose another filter to see more reminders.</p></div>');
}

function resourceGrid() {
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const found = content.resources.filter(resource => (filterCategory === 'All' || resource.category === filterCategory) &&
    words.every(word => [resource.title, resource.description, resource.category, resource.source, ...resource.keywords].join(' ').toLowerCase().includes(word)));
  document.querySelector('#resource-count').textContent = found.length + (found.length === 1 ? ' resource' : ' resources');
  document.querySelector('#resource-grid').innerHTML = found.length ? '<div class="tile-grid resource-tiles">' + found.map(resource => tile(resource)).join('') + '</div>' :
    '<div class="panel empty"><h2>No matching resources</h2><p>Try a different search or select All categories.</p></div>';
}

function resourcesPage() {
  return pageHeader('Resource Directory', 'Search official links for admissions, academics, housing, finances, and student life.') +
    '<div class="resource-controls"><label class="search-label">' + icon('search') + '<span class="sr-only">Search resources</span><input type="search" id="resource-search" placeholder="Search resources…" maxlength="120"></label>' +
    filters(['All', ...categories], filterCategory, 'category') + '</div><p id="resource-count" role="status" class="resource-count"></p><div id="resource-grid"></div>';
}

function chatPage() {
  const profileText = [profile.status === statuses[0] ? '' : profile.status, profile.level, stageLabel(profile.stage)].filter(Boolean).join(' · ');
  return pageHeader('AI Assistant', 'Ask RunnerConnect about international student life at ' + campus.name + '.',
    '<button class="button" data-new-chat type="button">' + icon('plus') + ' New chat</button>') +
    '<div class="chat-layout"><section class="panel chat-panel" aria-label="Conversation"><div class="chat-panel-heading"><span class="glyph blue">' + icon('spark') + '</span><div><h2>RunnerConnect</h2><p id="mode-label"></p></div></div>' +
    '<div id="conversation" class="conversation" aria-live="polite"></div><div class="chat-controls">' + promptButtons() + chatForm() +
    '<p class="privacy-note" id="chat-privacy"></p></div></section>' +
    '<aside class="chat-aside"><section class="panel guide-card"><span class="glyph amber">' + icon('sliders') + '</span><h2>My journey</h2><p>' +
    (profileText || 'Set your status and stage to get guidance that fits your journey.') + '</p><button type="button" class="button small" data-profile>Edit my journey</button></section>' +
    '<section class="panel guide-card"><span class="glyph lilac">' + icon('globe') + '</span><h2>Ask your advisor</h2><p>Confirm personal immigration or work authorization decisions with an advisor.</p><a href="#advisor" class="text-link">Find your contact ' + icon('arrow') + '</a></section></aside></div>';
}

function supportPage() {
  return pageHeader('About & support', 'Learn how RunnerConnect works and find official campus contacts.') +
    '<div class="guide-grid"><section class="panel guide-card"><span class="glyph blue">' + icon('mail') + '</span><h2>' + content.office.title + '</h2>' +
    '<p>Contact the office with questions about your arrival, student status, or employment authorization.</p>' +
    external(content.office.url, 'Campus international advising') + '<br>' + external(csuDirectory, 'Official CSU campus directory') +
    '</section><section class="panel guide-card"><span class="glyph amber">' + icon('info') + '</span><h2>About this project</h2>' +
    '<p>RunnerConnect AI is an independent MGMT 6770 student project at California State University, Bakersfield for international students across the CSU system.</p><p>Your journey settings, task completion, and update acknowledgments are stored separately for each campus in this browser. Chat history is kept in memory for this tab. When generative mode is configured, eligible questions and basic journey settings are sent to the model provider.</p></section></div>';
}

const campusSections = {
  academics: {
    description:'Find advising for your degree level, plan your courses, and get academic support.',
    ids:['undergrad-advising','grad-center','advising','admission']
  },
  housing: {
    description:'Plan where you’ll live and how you’ll get around Bakersfield.',
    ids:['housing','offcampus-housing','transport','map','prearrival','needs']
  },
  finances: {
    description:'Find official tuition schedules, payment options, and budgeting resources.',
    ids:['tuition','payment-plans','finance','needs']
  },
  career: {
    description:'Explore campus jobs, career preparation, and work authorization for international students.',
    ids:['work','careers','f1-cpt','f1-opt','j1-sponsor']
  },
  campus: {
    description:'Meet other students and find support as you settle into campus life.',
    ids:['community','counseling','health','needs','map']
  }
};

function campusPage() {
  const section = campusSections[currentRoute];
  const selected = section.ids.map(id => content.resources.find(item => item.id === id)).filter(item => applies(item.scope));
  return pageHeader(routes[currentRoute][0], section.description,
    currentRoute === 'career' ? '<a class="button blue-button" href="#on-campus-work">' + icon('briefcase') + ' On-Campus Work</a>' : '') +
    (currentRoute === 'career' ? '<div class="callout">' + icon('shield') + '<p>Confirm authorization with your DSO or exchange sponsor before starting any job or internship. <a href="#advisor">Talk to an advisor</a>.</p></div>' : '') +
    (currentRoute === 'academics' ? '<div class="callout">' + icon('book') + '<p>Review any holds with your academic advisor. Contact your DSO or sponsor before changing your course load.' +
      (campus.id === defaultCampusId ? ' ' + external('https://my.csub.edu/', 'Open myCSUB') : '') + '</p></div>' : '') +
    '<div class="tile-grid resource-tiles topic-tiles">' + selected.map(item => tile(item)).join('') + '</div>';
}

function datesPage() {
  const entries = content.dates.filter(date => datesFilter === 'All audiences' ||
    date.audience === 'All students' || date.audience === datesFilter || (datesFilter === 'Degree students' && date.audience === 'Undergraduate'));
  const dateSources = [
    {icon:'calendar', title:'Academic calendar', url:content.calendar, description:'Find term dates, registration milestones, and academic deadlines.'},
    {icon:'plane', title:'International orientation and check-in', url:content.checkin, description:'Confirm the schedule and reporting instructions for your program.'},
    {icon:'book', title:'International application deadlines', url:campus.admissions, description:'Check application and document dates for your level and program.'}
  ];
  return pageHeader('Important Dates', 'Plan around published milestones for ' + campus.name + '.',
    '<a class="button" href="#updates">' + icon('bell') + ' Updates</a>') +
    '<div class="callout">' + icon('calendar') + '<p>Deadlines can vary by program and are subject to change. Check the original source and your university email before making plans.</p></div>' +
    (campus.id === defaultCampusId ? filters(['All audiences', 'Degree students', 'Exchange'], datesFilter, 'dates') : '') +
    (entries.length ? '<div class="panel date-list">' + entries.map(date =>
      '<article class="date-row"><time class="date-box" datetime="' + date.date + '"><span>' + date.label + '</span><strong>' + date.day + '</strong></time>' +
      '<div><div class="update-meta"><span>' + date.term + '</span><span aria-hidden="true">·</span><span>' + date.audience + '</span></div><h2>' + date.title + '</h2><p>' + date.detail + '</p>' +
      external(date.url, date.source) + '</div></article>').join('') + '</div>' : '') +
    '<div class="tile-grid resource-tiles date-sources">' + dateSources.map(item => tile({...item,source:campus.name})).join('') + '</div>';
}

function advisorCard({title, glyph, description, email, phone, url, source}) {
  return '<article class="panel guide-card"><span class="glyph blue">' + icon(glyph) + '</span><h2>' + title + '</h2><p>' + description + '</p>' +
    (email ? '<a class="text-link contact-email" href="mailto:' + email + '">' + icon('mail') + email + '</a>' : '') +
    (phone ? '<a class="text-link contact-email" href="tel:+1' + phone.replace(/\D/g,'') + '">' + icon('phone') + phone + '</a>' : '') +
    external(url, source) + '</article>';
}

function advisorPage() {
  const {office} = content;
  const isExchange = profile.status === 'J-1';
  const isProspective = profile.stage === 'Exploring CSUB';
  const isBakersfield = campus.id === defaultCampusId;
  const contacts = isBakersfield ? [
    {title:'Prospective degree students', glyph:'book', description:'Ask International Admissions about applying, required documents, and what happens after admission.',
      email:'internationaladmission@csub.edu', url:office.url, source:'International Admissions directory'},
    {title:'Exchange students', glyph:'globe', description:'Contact CSUB Study Abroad about the exchange program. For immigration questions, contact the sponsor listed on your DS-2019.',
      email:'studyabroad@csub.edu', url:office.url, source:'Exchange program directory'},
    {title:'Course planning and enrollment', glyph:'checklist', description:profile.level === 'Graduate'
      ? 'Contact your graduate program director or assigned faculty advisor for course planning and graduation requirements.'
      : 'Find your advising center for course planning and degree requirements. If you are enrolled, check myCSUB for your assigned advisor.',
      url:profile.level === 'Graduate' ? 'https://www.csub.edu/graduatestudentcenter/index.shtml' : 'https://www.csub.edu/advising/', source:'CSUB academic advising'}
  ] : [
    {title:'International admissions', glyph:'book', description:'Ask about the application, required documents, and program deadlines.',
      url:campus.admissions, source:'Official international admissions'},
    {title:'Arrival and exchange support', glyph:'globe', description:'Ask about campus arrival procedures. Contact the sponsor listed on your DS-2019 for J-1 immigration questions.',
      url:content.arrival, source:'Campus international student guidance'},
    {title:'Course planning and enrollment', glyph:'checklist', description:'Find advising for your major or contact your graduate program to discuss courses and graduation requirements.',
      url:campus.academics, source:'Campus academic advising'}
  ];
  if (isExchange) contacts.unshift(contacts.splice(1, 1)[0]);
  return pageHeader('Talk to Advisor', 'Reach a real person for immigration, enrollment, and questions about your specific situation.') +
    '<section class="advisor-primary"><div class="advisor-info"><span class="glyph amber">' + icon('mail') + '</span><div><h2>' + office.title + '</h2><p>Start here for student status, arrival, travel, or work authorization questions.</p></div></div>' +
    '<div class="advisor-actions">' + (isBakersfield ? '<a class="button gold" href="mailto:' + (isProspective && !isExchange ? 'internationaladmission@csub.edu' : isExchange ? 'studyabroad@csub.edu' : office.email) +
    '">' + icon('mail') + ' Email an advisor</a><a class="button ghost" href="tel:+16616546113">' + icon('phone') + ' Call ' + office.phone + '</a>' +
    external(office.url, 'Official contact directory') : external(isProspective ? campus.admissions : office.url, isProspective ? 'Open international admissions' : 'Contact international advising', 'button gold')) + '</div></section>' +
    '<div class="guide-grid advisor-grid">' + contacts.map(advisorCard).join('') + '</div>' +
    '<div class="callout advisor-note">' + icon('info') + '<p>When you contact an advisor, share your program and the decision or deadline you’re facing. Ask how to submit any sensitive documents securely.</p></div>';
}

function campusWorkPage() {
  const isBakersfield = campus.id === defaultCampusId;
  return pageHeader('On-Campus Work', 'Find campus jobs and confirm what your student status allows before you start.',
    external(content.jobPortal, content.jobLabel, 'button blue-button')) +
    '<div class="callout">' + icon('info') + '<p>Ask your ' + campus.name + ' designated school official (DSO) or J-1 sponsor to confirm your eligibility, start date, and hours. <a href="#advisor">Talk to an advisor</a>.</p></div>' +
    '<div class="guide-grid">' +
    '<section class="panel guide-card"><span class="glyph blue">' + icon('shield') + '</span><h2>F-1 requirements</h2><ul class="work-list">' +
    '<li>Maintain F-1 status and ask your DSO to verify the role qualifies as on-campus employment.</li>' +
    '<li>The usual limit is 20 hours per week in total while school is in session. Full-time work may be permitted during qualifying breaks if your university allows it.</li>' +
    '<li>New students generally may not start more than 30 days before classes begin. Check with your DSO before continuing any work after program completion.</li></ul>' +
    external(onCampusWork.f1, '8 CFR § 214.2(f)(9)(i)') + '<br>' +
    external(federalSources.studentsAndEmployment, 'USCIS · Students and Employment') + '</section>' +
    '<section class="panel guide-card"><span class="glyph lilac">' + icon('globe') + '</span><h2>J-1 requirements</h2><ul class="work-list">' +
    '<li>College and university students generally need good academic standing, a full course of study during the term, and advance written approval from their sponsor’s responsible officer for the specific job.</li>' +
    '<li>Combined employment generally cannot exceed 20 hours per week outside official school breaks or annual vacation. Ask your sponsor to confirm what applies to your exchange category.</li></ul>' +
    external(onCampusWork.j1, '22 CFR § 62.23(g)') + '<br>' +
    external('https://j1visa.state.gov/programs/college-and-university-student/', 'U.S. Department of State · BridgeUSA') + '</section>' +
    '<section class="panel guide-card"><span class="glyph amber">' + icon('briefcase') + '</span><h2>Find campus listings</h2><ol class="work-list">' +
    '<li>Open ' + campus.name + '’s employment page and look for on-campus or Student Assistant postings.</li><li>Check the employer, work location, and schedule. Confirm with your advisor that the position qualifies for your status.</li></ol>' +
    external(content.jobs, campus.name + ' job search guidance') + '</section>' +
    '<section class="panel guide-card"><span class="glyph green">' + icon('checklist') + '</span><h2>After you receive an offer</h2><p>Ask for the offer in writing. If you need a Social Security number for employment, ask the international office about support letters and follow the hiring department’s onboarding instructions.</p>' +
    external(content.work, campus.name + ' employment advising') + (isBakersfield ? '<br>' + external(content.letter, 'CSUB letter requests') : '') +
    '<br>' + external(federalSources.ssn, 'Social Security Administration · Student SSNs') + '</section></div>';
}

const views = {dashboard, chat:chatPage, immigration:immigrationPage, checklist:checklistPage, updates:updatePage, resources:resourcesPage,
  academics:campusPage, housing:campusPage, finances:campusPage, career:campusPage, 'on-campus-work':campusWorkPage,
  campus:campusPage, dates:datesPage, advisor:advisorPage, support:supportPage};

function render() {
  updateChrome();
  main.innerHTML = views[currentRoute]();
  document.title = (currentRoute === 'dashboard' ? '' : routes[currentRoute][0] + ' · ') +
    'RunnerConnect AI — Your International Student Companion at ' + (campus.short ?? campus.name);
  if (currentRoute === 'resources') {
    document.querySelector('#resource-search').value = search;
    resourceGrid();
  }
  if (currentRoute === 'chat') renderConversation();
}

function navigate() {
  if (location.hash === '#main') return;
  const hash = location.hash.slice(1);
  const next = Object.hasOwn(routes, hash) ? hash : 'dashboard';
  if (currentRoute === next) return;
  if (currentRoute === 'dashboard' && next === 'checklist') {
    taskGroup = defaultChecklist(profile);
    taskTopic = 'All tasks';
  }
  currentRoute = next;
  closeMenu();
  render();
  window.scrollTo(0, 0);
  if (hash) main.focus({preventScroll:true});
}

const openAIFallbackMessages = {
  'invalid-api-key':'OpenAI rejected the API key. Check the key in the server configuration and restart RunnerConnect.',
  'project-or-model-access':'OpenAI could not access the configured project or model. Check the project permissions and model settings.',
  'api-quota':'The OpenAI API project has no available quota. Check API billing and usage.',
  'rate-limit':'OpenAI reached a rate limit. Try again in a moment.',
  'provider-timeout':'OpenAI took too long to respond. Try again.',
  'provider-unavailable':'OpenAI could not be reached or could not complete this request.',
  'unusable-reply':'OpenAI returned an answer RunnerConnect could not use.'
};

function renderConversation() {
  const log = document.querySelector('#conversation');
  if (!log) return;
  document.querySelector('#mode-label').textContent = configured ? 'OpenAI configured · curated guidance for sensitive topics' : 'Free mode · curated guidance';
  document.querySelector('#chat-privacy').textContent = 'Keep passport, SEVIS, and other personal identifiers out of chat. ' +
    (configured ? 'Eligible questions may be sent to OpenAI.' : 'Chat history stays in this tab.');
  log.replaceChildren();
  if (!messages.length) {
    log.innerHTML = '<div class="welcome-chat"><span class="glyph blue">' + icon('spark') + '</span><h3>What can I help you find?</h3><p>Ask about maintaining status, arrivals, campus services, or work.</p></div>';
  }
  for (const message of messages) {
    const bubble = document.createElement('article');
    bubble.className = 'bubble ' + message.role;
    const name = document.createElement('strong');
    name.textContent = message.role === 'user' ? 'You' : message.mode === 'generative' ? 'RunnerConnect · OpenAI' : 'RunnerConnect · Curated guidance';
    const text = document.createElement('p');
    text.textContent = message.text;
    bubble.append(name, text);
    const fallbackNote = openAIFallbackMessages[message.fallbackReason];
    if (fallbackNote) {
      const note = document.createElement('p');
      note.className = 'provider-note';
      note.textContent = fallbackNote + ' Showing curated guidance.';
      bubble.append(note);
    }
    if (message.sources?.length) {
      const links = document.createElement('div');
      links.className = 'source-links';
      for (const item of message.sources) {
        const link = document.createElement('a');
        link.href = item.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'text-link';
        link.textContent = item.title;
        link.insertAdjacentHTML('beforeend', icon('external'));
        links.append(link);
      }
      bubble.append(links);
    }
    log.append(bubble);
  }
  if (pending) log.insertAdjacentHTML('beforeend','<p class="chat-status" role="status">Finding official guidance…</p>');
  if (error) {
    const failure = document.createElement('p');
    failure.className = 'chat-error';
    failure.setAttribute('role', 'alert');
    failure.textContent = error;
    log.append(failure);
  }
  const field = document.querySelector('#question');
  if (field.value !== draft) field.value = draft;
  document.querySelector('.send').disabled = pending;
  document.querySelectorAll('[data-prompt], [data-new-chat]').forEach(button => { button.disabled = pending; });
  log.scrollTop = log.scrollHeight;
}

async function ask(question) {
  if (pending || !question.trim()) return;
  const value = question.trim();
  const version = chatVersion;
  const previousQuestion = messages.findLast(item => item.role === 'user')?.text ?? '';
  pending = true;
  error = '';
  draft = '';
  messages.push({role:'user', text:value});
  if (currentRoute !== 'chat') location.hash = 'chat';
  renderConversation();
  try {
    const response = await fetch('/api/chat', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({question:value, previousQuestion, campusId:campus.id, profile:{...profile}}),
      signal:AbortSignal.timeout(30000)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    if (version === chatVersion) messages.push({role:'assistant', text:result.answer, sources:result.sources, mode:result.mode, fallbackReason:result.fallbackReason});
  } catch {
    if (version === chatVersion) {
      messages.pop();
      if (!draft) draft = value;
      error = 'The assistant is unavailable right now. Try sending your question again.';
    }
  } finally {
    if (version === chatVersion) {
      pending = false;
      renderConversation();
    }
  }
}

function openProfile(opener) {
  const dialog = document.createElement('dialog');
  dialog.className = 'onboarding';
  dialog.setAttribute('aria-labelledby', 'journey-title');
  const setup = normalizeProfile(profile);
  let campusId = campus.id;
  let step = 0;
  const titles = ['Where are you in your CSU journey?', 'Where do you plan to live?', 'What would you like help with?'];
  const descriptions = ['We’ll suggest the checklist and resources that fit your plans.', 'Choose your current or planned housing situation.', 'Select as many interests as you like.'];

  function select(label, name, values, selected, required = false) {
    return '<label>' + label + '<select name="' + name + '"' + (required ? ' required' : '') + '>' +
      (required ? '<option value="" disabled' + (!selected ? ' selected' : '') + '>Choose an option</option>' : '') +
      values.map(value => '<option value="' + value + '"' + (selected === value ? ' selected' : '') + '>' +
        (name === 'stage' && value === 'Exploring CSUB' ? 'Exploring ' + (getCampus(campusId).short ?? getCampus(campusId).name) : value) + '</option>').join('') +
      '</select></label>';
  }

  function choices(values, name, type, selected) {
    return '<fieldset class="onboarding-choices"><legend class="sr-only">' + (name === 'housing' ? 'Housing situation' : 'Areas of interest') + '</legend>' + values.map(value =>
      '<label><input type="' + type + '" name="' + name + '" value="' + value + '"' + (selected.includes(value) ? ' checked' : '') +
      (type === 'radio' ? ' required' : '') + '><span>' + value + '</span></label>').join('') + '</fieldset>';
  }

  function showStep() {
    const fields = [
      '<label for="onboard-campus">CSU campus' + campusSelect('onboard-campus', campusId) + '</label>' +
      select('Student stage', 'stage', stages, setup.stage, true) +
      select('Academic level', 'level', levels, setup.level, true) +
      select('Immigration status (optional)', 'status', statuses, setup.status),
      choices(housingOptions, 'housing', 'radio', [setup.housing]),
      choices(interests, 'interests', 'checkbox', setup.interests)
    ];
    dialog.innerHTML = '<form><div class="dialog-heading"><div><div class="step-number">My Journey · Step ' + (step + 1) + ' of 3</div>' +
      '<h2 id="journey-title" tabindex="-1">' + titles[step] + '</h2><p>' + descriptions[step] + '</p></div>' +
      '<button class="button icon-button" type="button" data-cancel aria-label="Close">' + icon('close') + '</button></div>' +
      '<progress max="3" value="' + (step + 1) + '" aria-label="Onboarding progress"></progress>' + fields[step] +
      '<div class="dialog-actions"><button class="button" type="button" ' + (step ? 'data-back>Back' : 'data-cancel>Cancel') + '</button>' +
      '<button class="button blue-button" type="submit">' + (step < 2 ? 'Continue ' + icon('arrow') : 'Save my journey') + '</button></div></form>';
    dialog.querySelector('h2').focus();
  }

  function capture() {
    const data = new FormData(dialog.querySelector('form'));
    if (step === 2) setup.interests = data.getAll('interests');
    else {
      if (step === 0) {
        campusId = data.get('campus');
        data.delete('campus');
      }
      Object.assign(setup, Object.fromEntries(data));
    }
  }

  dialog.addEventListener('submit', event => {
    event.preventDefault();
    capture();
    if (step === 2) return dialog.close('save');
    step++;
    showStep();
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-cancel')) dialog.close('cancel');
    if (button?.hasAttribute('data-back')) {
      capture();
      step--;
      showStep();
    }
  });
  dialog.addEventListener('change', event => {
    if (event.target.id !== 'onboard-campus') return;
    campusId = event.target.value;
    const selectedCampus = getCampus(campusId);
    dialog.querySelector('option[value="Exploring CSUB"]').textContent = 'Exploring ' + (selectedCampus.short ?? selectedCampus.name);
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'save') {
      changeCampus(campusId);
      Object.assign(profile, normalizeProfile(setup));
      content = campusContent(campus.id, profile.status);
      resetViewsForCampus();
      render();
      announceChange('Journey settings saved.');
      main.querySelector('[data-profile]')?.focus();
    } else {
      opener.focus();
    }
    dialog.remove();
  });
  document.body.append(dialog);
  showStep();
  dialog.showModal();
  dialog.querySelector('h2').focus();
}

function closeMenu() {
  sidebar.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
  menu.setAttribute('aria-label','Open navigation');
}

menu.innerHTML = icon('menu');
menu.addEventListener('click', () => {
  if (sidebar.classList.contains('open')) return closeMenu();
  sidebar.classList.add('open');
  menu.setAttribute('aria-expanded','true');
  menu.setAttribute('aria-label','Close navigation');
  nav.querySelector('a[aria-current]')?.focus();
});
sidebar.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  closeMenu();
  if (link.hash === location.hash && menu.offsetWidth) menu.focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar.classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if ('profile' in data) return openProfile(button);
  if ('prompt' in data) return ask(primaryPrompts[Number(data.prompt)].question.replace('CSUB', campus.short ?? campus.name));
  if ('newChat' in data) {
    messages.length = 0;
    draft = '';
    error = '';
    renderConversation();
    return document.querySelector('#question').focus();
  }
  if ('review' in data) {
    const wasReviewed = Boolean(reviewed[data.review]);
    if (wasReviewed) delete reviewed[data.review];
    else reviewed[data.review] = new Date().toISOString();
    announceChange(wasReviewed ? 'Update marked as not reviewed.' : 'Update marked as reviewed.');
  }
  if ('topic' in data) taskTopic = data.topic;
  else if ('group' in data) {
    taskGroup = data.group;
    taskTopic = 'All tasks';
  }
  else if ('guide' in data) guideFilter = data.guide;
  else if ('category' in data) filterCategory = data.category;
  else if ('updates' in data) updateFilter = data.updates;
  else if ('dates' in data) datesFilter = data.dates;
  else if (!('review' in data)) return;
  const [key, value] = Object.entries(data)[0];
  render();
  (main.querySelector('[data-' + key + '="' + CSS.escape(value) + '"]') ?? main.querySelector('.filter[aria-pressed="true"]'))?.focus({preventScroll:true});
});

document.querySelector('#top-actions').addEventListener('change', event => {
  if (event.target.id !== 'active-campus') return;
  changeCampus(event.target.value);
  render();
  announceChange('Campus switched to ' + campus.name + '.');
  document.querySelector('#active-campus').focus();
});

main.addEventListener('change', event => {
  const input = event.target;
  if (input.dataset.task) {
    const id = input.dataset.task;
    if (input.checked) completed.add(id);
    else completed.delete(id);
    announceChange(input.checked ? 'Task completed.' : 'Task reopened.');
    if (currentRoute === 'dashboard') {
      document.querySelector('#preview-progress').innerHTML = progressMarkup(checklistTasks(defaultChecklist(profile), profile, content));
    } else {
      document.querySelector('#check-progress').innerHTML = progressMarkup(filteredTasks());
    }
  } else if (input.id === 'all-statuses') {
    showAllStatuses = input.checked;
    render();
    document.querySelector('#all-statuses').focus();
  }
});
main.addEventListener('input', event => {
  if (event.target.id === 'resource-search') {
    search = event.target.value;
    resourceGrid();
  } else if (event.target.id === 'question' && currentRoute === 'chat') {
    draft = event.target.value;
  }
});
main.addEventListener('submit', event => {
  if (!event.target.matches('[data-chat]')) return;
  event.preventDefault();
  ask(new FormData(event.target).get('question'));
});

window.addEventListener('hashchange', navigate);
navigate();
if (!currentRoute) {
  currentRoute = 'dashboard';
  render();
}
fetch('/api/config').then(response => response.json()).then(config => {
  configured = Boolean(config.generative);
  if (currentRoute === 'chat') renderConversation();
}).catch(() => {});
