import { checklistNames, housingOptions, interests, levels, stages, statuses } from './data.js';
import { campusContent } from './campus-content.js';

const stageDetails = {
  'Exploring CSUB': {group:'Before Arrival', resources:['admission','tuition','prearrival'], route:'advisor', action:'Contact International Admissions', next:'Review the international application requirements for your degree, then confirm your program deadline.'},
  'Recently admitted': {group:'Before Arrival', resources:['prearrival','insurance','housing'], route:'dates', action:'See Important Dates', next:'Read your admission messages, confirm your international student documents, and check the dates for your start term.'},
  'Preparing to travel': {group:'Before Arrival', resources:['prearrival','transport','arrival'], route:'checklist', action:'Open Before Arrival', next:'Confirm your travel documents, travel to Bakersfield, housing, and arrival instructions before departing.'},
  'Newly arrived': {group:'First 30 Days', resources:['arrival','advising','insurance'], route:'checklist', action:'Open First 30 Days', next:'Confirm your immigration check-in and international orientation instructions as soon as you arrive.'},
  'Current student': {group:'Current Students', resources:['visa','advising','community'], route:'immigration', action:'Review immigration guidance', next:'Check your enrollment and keep your international advisor or sponsor informed before changing your course load or starting work.'},
  'Preparing for graduation': {group:'Graduates and Career', resources:['work','careers','advising'], route:'career', action:'Explore Career and Employment', next:'Verify your graduation requirements and ask your international advisor or sponsor to review options after program completion.'}
};

const previousStages = {
  'Before arrival':'Preparing to travel',
  'When you arrive':'Newly arrived',
  'During your studies':'Current student',
  'Preparing to graduate':'Preparing for graduation'
};

export function normalizeProfile(profile) {
  const stage = stages.includes(profile?.stage) ? profile.stage : Object.hasOwn(previousStages, profile?.stage) ? previousStages[profile.stage] : '';
  return {
    stage,
    level: levels.includes(profile?.level) ? profile.level : profile?.level === 'Exchange' ? 'Other or unsure' : '',
    status: statuses.includes(profile?.status) ? profile.status : statuses[0],
    housing: housingOptions.includes(profile?.housing) ? profile.housing : '',
    interests: interests.filter(item => Array.isArray(profile?.interests) && profile.interests.includes(item))
  };
}

export const hasProfile = profile => Boolean(profile.stage && profile.level && profile.housing);
export const stagePlan = profile => stageDetails[profile.stage];
export const defaultChecklist = profile => stagePlan(profile)?.group ?? checklistNames[0];

export function appliesToStatus(scope, status) {
  return !['F-1', 'J-1'].includes(scope) || !['F-1', 'J-1'].includes(status) || status === scope;
}

export function checklistTasks(group, profile, content = campusContent()) {
  return content.tasks.filter(task => task.group === group && appliesToStatus(task.scope, profile.status)).map(task => {
    if (task.id !== 'housing') return task;
    if (profile.housing === 'Off-campus') return {...task, title:'Confirm off-campus housing', detail:'Check your rental agreement, move-in arrangements, and commute.', url:resourceById(content.resources, 'offcampus-housing').url};
    if (profile.housing === 'On-campus') return {...task, title:'Confirm on-campus housing and move-in', detail:'Check your room assignment and arrival instructions with your housing office.'};
    return task;
  });
}

export function recommendedTasks(profile, completed, content = campusContent()) {
  const group = defaultChecklist(profile);
  return checklistTasks(group, profile, content).filter(task => !completed.has(task.id)).sort((a, b) => scoreTask(b, profile) - scoreTask(a, profile));
}

function scoreTask(task, profile) {
  return (task.priority ? 20 : 0) + (task.phases?.includes(profile.stage) ? 6 : 0) +
    (profile.interests.includes(task.interest) ? 3 : 0) + (task.optional ? -1 : 0);
}

function resourceById(resources, id) {
  return resources.find(resource => resource.id === id);
}

export function recommendedResources(profile, content = campusContent()) {
  const plan = stagePlan(profile);
  const resource = id => resourceById(content.resources, id);
  if (!plan) return ['arrival','housing','health','work'].map(resource);

  const recommendations = {
    Immigration: profile.status === 'J-1' ? 'j1-sponsor' : profile.status === 'F-1' && profile.stage === 'Current student' ? 'f1-status' : 'visa',
    Housing: profile.housing === 'Off-campus' ? 'offcampus-housing' : 'housing',
    Transportation:'transport',
    Academics: profile.level === 'Graduate' ? 'grad-center' : profile.level === 'Undergraduate' ? 'undergrad-advising' : 'advising',
    Finances:'tuition',
    Employment: profile.stage === 'Preparing for graduation' ? profile.status === 'F-1' ? 'f1-opt' : 'careers' : 'campus-work',
    'Campus involvement':'community',
    'Health and wellness':'health'
  };
  const matches = profile.interests.map(interest => recommendations[interest]);
  const stageResources = plan.resources.map(id => id === 'advising' ? recommendations.Academics : id === 'housing' ? recommendations.Housing : id);
  const housing = profile.housing && profile.housing !== 'Undecided' && plan.group === 'Before Arrival' ? [recommendations.Housing] : [];
  return [...new Set([stageResources[0], ...matches, ...housing, ...stageResources.slice(1)])]
    .slice(0, Math.max(4, matches.length + 1)).map(resource);
}
