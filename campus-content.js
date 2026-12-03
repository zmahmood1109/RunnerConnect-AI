import { defaultCampusId, getCampus } from './campuses.js';
import {
  calendar, federalSources, handshake, immigration, importantDates, jobSearch, office, onCampusWork, resources, tasks, updates
} from './data.js';

const sharedImmigration = [
  {id:'i94', title:'Official I-94 arrival record', icon:'shield', category:'Immigration', url:federalSources.i94, source:'U.S. Customs and Border Protection',
    description:'Retrieve your U.S. arrival and departure record from CBP.',
    keywords:['i94','i 94','arrival record','admit until date','cbp'], sensitive:true,
    answer:'Get your most recent I-94 from U.S. Customs and Border Protection. Ask your campus international advisor or sponsor how to resolve an error or interpret what appears on your record.'},
  {id:'i94-help', title:'I-94 help and official portal instructions', icon:'info', category:'Immigration',
    url:federalSources.i94Help, source:'U.S. Customs and Border Protection Help Center',
    description:'Learn how CBP publishes and explains the I-94 arrival record.',
    keywords:['i94 help','i 94 help','cbp help'], sensitive:true,
    answer:'CBP’s Help Center explains the I-94 and points to the official portal.'},
  {id:'student-visa', title:'U.S. student visas', icon:'globe', category:'Immigration', url:federalSources.studentVisa, source:'U.S. Department of State',
    description:'Read federal information about the student visa application and travel.',
    keywords:['apply for a visa','visa interview','embassy','student visa application','consulate'], sensitive:true,
    answer:'Use the State Department’s student visa page for the federal application process. Ask your campus or exchange sponsor to confirm which program document and procedures apply to you.'}
];

const templates = {
  arrival: ['arrival','Arrival & orientation','Review your campus’s arrival, check-in, and orientation instructions.',
    'Open the selected campus’s new student guidance. Confirm how to register for orientation and when and how to complete immigration check-in for your program.'],
  visa: ['rules','Visa & immigration','Find your campus’s forms, reporting procedures, and advising contacts.',
    'Contact your campus international advisor or the sponsor on your DS-2019 before changing enrollment, traveling, or working. Use their forms and procedures for your own case.'],
  housing: ['housing','Campus housing','Check residence options, availability, and move-in steps.',
    'Review the campus housing office’s application process, published costs, and move-in instructions before making arrangements.'],
  'offcampus-housing': ['housing','Off-campus housing planning','Ask the campus housing office about local resources and commuting options.',
    'Ask the campus housing office if it provides off-campus rental resources. Verify lease terms, total costs, and transportation before committing.'],
  health: ['life','Health and wellness resources','Find your campus’s wellness contacts through student services.',
    'Use the university’s student resources or ask student services to connect you with the campus health and counseling offices.'],
  insurance: ['arrival','International health insurance guidance','Check the campus instructions for any coverage, enrollment, payment, or waiver steps.',
    'Start with the campus’s international student instructions. Confirm applicable coverage, payment, and waiver requirements for your term directly with the international office.'],
  advising: ['academics','Advising & academic support','Find advising, enrollment guidance, and academic support for this campus.',
    'Use your campus’s academic resources or student portal to find your advisor. Ask your international advisor before reducing your course load.'],
  work: ['work','Student work authorization','Contact your campus to confirm how to get required employment approval.',
    'Ask your campus DSO or J-1 sponsor whether the role and start date are permitted. Confirm what applies to on-campus work, internships, CPT, or OPT before accepting a start date.'],
  community: ['life','Campus involvement','Find student organizations, events, and student support for this campus.',
    'Use your university’s student resources to find clubs, activities, and campus support.'],
  transport: ['transport','Campus transportation','Review local transit, commuting, and parking resources.',
    'Check your university’s transportation information for routes, passes, parking, and shuttles. Verify schedules before traveling.'],
  map: ['university','University website and campus location','Find the university’s campus map and plan where you’ll need to go.',
    'Use the university website to find its official map and confirm the location and campus that your program uses.'],
  needs: ['life','Basic needs and student support','Find campus referrals for food, housing, and other essentials.',
    'Contact campus student services for referrals to locally available food, housing, and other basic-needs support.'],
  prearrival: ['arrival','Before you arrive','Find travel preparation and new student instructions for this campus.',
    'Read your admission communications and the university’s arrival guide. Confirm required documents, check-in timing, and travel plans with your campus.'],
  careers: ['jobs','Career services and job search','Locate job search tools and your campus career office.',
    'Use the university’s career resources to find postings and career support. Confirm immigration authorization separately before starting work.'],
  'campus-work': ['jobs','Find on-campus jobs','Use the selected campus’s job search or student employment page.',
    'Use your selected university’s student employment page. Confirm with your DSO or your J-1 sponsor whether the position qualifies and what approval is required before starting.'],
  finance: ['finance','Tuition and payment resources','Review the campus’s tuition and student account information.',
    'Check the campus’s published tuition guidance and your student account for your actual charges and due dates.'],
  tuition: ['finance','Tuition and fees','Check costs, billing, and payment dates for your program.',
    'Use the campus fee schedule or student accounts office to verify your charges and due dates.'],
  'payment-plans': ['finance','Tuition payment options','Check with student accounts for payment options and any enrollment requirements.',
    'Ask the campus student accounts office which payment options are available for your account and term.'],
  'undergrad-advising': ['academics','Undergraduate advising','Find campus advising and degree planning information.',
    'Use your university’s academic advising resources to identify an advisor for your major.'],
  'grad-center': ['academics','Graduate advising and support','Find the campus advising office or your academic program contact.',
    'Contact your graduate program for its advising process, program deadlines, and graduation requirements.'],
  counseling: ['life','Counseling and adjustment support','Use the campus student resources to find counseling and other support.',
    'Ask student services to direct you to your campus’s counseling and wellness resources.'],
  admission: ['admissions','International admissions','Check campus and program requirements, documents, and application deadlines.',
    'Start at your selected university’s international admissions page and confirm the exact requirements for your degree or program before submitting materials.']
};

const taskLinks = {
  apply:'admissions', program:'advising', documents:'arrival', housing:'housing', insurance:'arrival',
  ride:'transport', checkin:'checkin', orientation:'arrival', advising:'academics', fees:'finance', community:'life',
  sponsor:'advising', 'campus-job':'work', cpt:'work', 'study-support':'academics', 'plan-end':'advising',
  graduation:'calendar', opt:'work', 'academic-training':'advising', 'career-prep':'jobs'
};
const localTaskDetails = {
  'fees':'Check this university’s tuition, fee due dates, and payment instructions in its student portal.',
  'checkin':'Follow your own campus’s deadline and document instructions for immigration check-in.',
  'orientation':'Confirm whether you need to complete an online or in-person orientation and how to register.',
  'advising':'Use your university’s advising guide to find your advisor, prepare course options, and review holds.',
  'insurance':'Check the international office’s coverage, payment, and waiver instructions for your term.',
  'community':'Use this campus’s student resources to look for clubs and activities.',
  'career-prep':'Use your campus career services for résumé support, career coaching, and job search tools.'
};

function linksFor(campus, status) {
  const arrival = status === 'J-1' && campus.exchangeArrival ? campus.exchangeArrival : campus.arrival;
  return {
    ...campus, arrival, checkin:status === 'J-1' && campus.exchangeArrival ? arrival : campus.checkin ?? arrival,
    rules:campus.rules ?? campus.advising, work:campus.work ?? campus.rules ?? campus.advising,
    transport:campus.transport ?? campus.life, finance:campus.finance ?? campus.university
  };
}

function campusResources(campus, links) {
  return resources.map(resource => {
    const template = templates[resource.id];
    if (!template) return { ...resource, category:'Immigration' };
    const [link, title, description, answer] = template;
    return { ...resource, title, description, answer, url:links[link], source:campus.name };
  });
}

function campusImmigration() {
  return immigration.map(item => {
    if (item.id !== 'f1-cpt' && item.id !== 'f1-opt') return item;
    return {
      ...item, url:federalSources.training, source:'USCIS Policy Manual · Practical Training',
      description:item.id === 'f1-cpt'
        ? 'Curricular Practical Training (CPT) may authorize eligible F-1 students for curricular work experience. Ask your campus DSO how to apply and wait for authorization before beginning.'
        : 'Optional Practical Training (OPT) may authorize eligible F-1 students to work in their area of study. Ask your campus DSO to review your program end date, filing window, and authorization before starting.'
    };
  });
}

const defaultContent = {
  campus:getCampus(defaultCampusId), office,
  resources:[...resources, ...sharedImmigration], immigration, tasks, updates,
  dates:importantDates, calendar, jobPortal:handshake, jobLabel:'Find jobs on Handshake', jobs:jobSearch, work: onCampusWork.policy,
  letter:onCampusWork.letter, arrival:getCampus(defaultCampusId).arrival,
  checkin:getCampus(defaultCampusId).arrival
};

const localizedDates = {
  'long-beach': [
    {date:'2027-01-19', label:'JAN', day:'19', term:'Spring 2027', audience:'New international students',
      title:'International Student Orientation', detail:'Cal State Long Beach lists in-person orientation for incoming international students.',
      url:'https://www.csulb.edu/international/newly-admitted-students/new-student-requirements', source:'Cal State Long Beach new student requirements'}
  ],
  'san-diego': [
    {date:'2027-01-19', label:'JAN', day:'19', term:'Spring 2027', audience:'All students',
      title:'Tuition and fees deadline', detail:'SDSU lists this date for spring tuition and fees, including the international student fee. Verify your individual account.',
      url:'https://registrar.sdsu.edu/calendars/academic/spring-2027', source:'SDSU Registrar'},
    {date:'2027-01-21', label:'JAN', day:'21', term:'Spring 2027', audience:'All students',
      title:'First day of spring classes', detail:'Verify individual course dates and campus-specific details with the Registrar.',
      url:'https://registrar.sdsu.edu/calendars/academic/spring-2027', source:'SDSU Registrar'}
  ],
  maritime: [
    {date:'2027-03-01', label:'MAR', day:'01', term:'Fall 2027', audience:'Undergraduate',
      title:'Solano campus application deadline', detail:'Cal Poly has extended the Solano campus undergraduate application deadline to March 1.',
      url:'https://www.calpoly.edu/admissions/international-student/dates-and-deadlines', source:'Cal Poly international admissions dates'}
  ]
};

export function campusContent(id, status) {
  const campus = getCampus(id);
  if (campus.id === defaultCampusId) return defaultContent;
  const links = linksFor(campus, status);
  const guides = campusImmigration();
  const localized = campusResources(campus, links).map(resource => {
    const guide = guides.find(item => item.id === resource.id);
    return guide ? {...resource, ...guide, answer:guide.description} : resource;
  });
  const campusUpdates = [
    {id:'local-arrival-v1', scope:'All students', stage:'Newly arrived', type:'Campus instructions',
      title:'Check arrival and orientation instructions at ' + campus.name,
      summary:'Confirm the campus’s required steps, check-in timing, and orientation for your program with the international student office.',
      source:campus.name + ' new international students', url:links.checkin},
    {id:'local-employment-v1', scope:'All students', stage:'Current student', type:'Campus employment',
      title:'Confirm employment procedures with your campus',
      summary:'Check the local approval, paperwork, and job search steps before starting on-campus work or a training placement.',
      source:campus.name + ' international student services', url:links.work}
  ];
  if (campus.notices) campusUpdates.unshift({
    id:'local-notices-v1', scope:'All students', stage:'Current student', type:'Campus notices',
    title:'Review your campus’s immigration updates', summary:'Check the university’s notice page for current developments and advising information.',
    source:campus.name + ' immigration updates', url:campus.notices
  });
  for (const date of localizedDates[campus.id] ?? []) {
    campusUpdates.push({
      id:'date-' + date.date + '-v1', scope:date.audience, stage:'Recently admitted', type:'Campus announcement',
      date:new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeZone:'UTC'}).format(new Date(date.date)),
      title:date.title, summary:date.detail, source:date.source, url:date.url
    });
  }
  return {
    campus, office:{title:campus.name + ' international advising', url:campus.advising},
    resources:[...localized, ...sharedImmigration], immigration:guides,
    tasks:tasks.map(task => ({...task, url:links[taskLinks[task.id]] ?? task.url, detail:localTaskDetails[task.id] ?? task.detail})),
    updates:[...campusUpdates, ...updates.filter(update => ['enrollment-v1','travel-v2','i94-v1','exchange-v1'].includes(update.id))],
    dates:localizedDates[campus.id] ?? [], calendar:campus.calendar,
    jobPortal:campus.jobPortal ?? campus.jobs, jobLabel:campus.jobLabel ?? 'Find campus jobs', jobs:campus.jobs,
    work:links.work, arrival:links.arrival, checkin:links.checkin
  };
}
