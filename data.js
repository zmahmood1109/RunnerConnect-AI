const campus = 'https://www.csub.edu';
const isp = campus + '/isp';
const arrival = isp + '/earn-a-degree/post-arrival-checklist.shtml';
const contact = isp + '/contact-international-students.shtml';
const prearrival = isp + '/earn-a-degree/post-admission-pre-arrival-arrival.shtml';

export const categories = ['Getting started', 'Immigration', 'Campus life', 'Wellness', 'Academics', 'Careers'];

export const resources = [
  {id:'arrival', category:'Getting started', icon:'plane', title:'Arrival & orientation', source:'CSUB Post-Arrival Checklist', url:arrival,
    description:'Know what to do before your first week on campus.',
    keywords:['arrival','arrive','orientation','check in','new student','first week','i 94','just got here','landed'],
    answer:'Start with CSUB’s post-arrival checklist. Attend international orientation, confirm your immigration check-in instructions, and arrange an appointment with your academic advisor. Check your CSUB email for the schedule and ask International Students & Programs how to submit your I-94 securely.'},
  {id:'visa', category:'Immigration', icon:'globe', title:'Visa & immigration', source:'CSUB Current International Students', url:isp+'/current-international-students.shtml',
    description:'Find guidance on student status, travel, and forms.',
    keywords:['visa','immigration','f 1','j 1','i 20','sevis','dso','status','travel signature','passport','reentry','re entry'],
    sensitive:true,
    answer:'Use the Current International Students page for forms and university procedures. Before changing your enrollment, traveling internationally, or making a decision that affects your status, ask CSUB International Students & Programs to review your situation.'},
  {id:'housing', category:'Campus life', icon:'home', title:'Housing & living', source:'CSUB Student Housing & Residence Life', url:campus+'/housing/',
    description:'Explore residence halls and plan your move to Bakersfield.',
    keywords:['housing','residence','dorm','roommate','rent','apartment','live on campus','place to live','move in','accommodation'],
    answer:'Visit Student Housing & Residence Life for residence halls, application information, and move-in details. If you are comparing off-campus options, check your total monthly costs, lease terms, and transportation to campus before committing.'},
  {id:'health', category:'Wellness', icon:'heart', title:'Health & wellness', source:'CSUB Student Health Services', url:campus+'/healthcenter/',
    description:'Connect with campus healthcare and wellness services.',
    keywords:['health','wellness','doctor','clinic','sick','immunization','vaccination','medical'],
    answer:'Student Health Services is the starting point for campus clinic appointments, immunizations, and questions about available care. Use the official page to check current appointment options and hours.'},
  {id:'insurance', category:'Wellness', icon:'shield', title:'International health insurance', source:'CSUB Post-Arrival Checklist', url:arrival,
    description:'Review CSUB’s coverage instructions for international students.',
    keywords:['insurance','health coverage','insurance plan','policy waiver','coverage','student insurance'],
    sensitive:true,
    answer:'CSUB’s arrival checklist says international students need valid health insurance while studying. Check your CSUB email for purchase instructions, and ask International Students & Programs to confirm any sponsorship exceptions, dates, or plan requirements that apply to you.'},
  {id:'advising', category:'Academics', icon:'book', title:'Advising & academic support', source:'CSUB Academic Resources', url:campus+'/advising/academic-resources.shtml',
    description:'Find advising, tutoring, and other academic services.',
    keywords:['academic','advisor','advising','tutoring','tutor','register','registration','classes','class','enroll','enrollment','hold','library','writing'],
    answer:'Look in myCSUB for your academic advisor and any holds. Your advisor can help you plan courses and resolve advising holds. The Academic Resources page also lists tutoring, library, and technology services. International students should check with their international advisor before dropping classes or changing their course load.'},
  {id:'work', category:'Careers', icon:'briefcase', title:'Work authorization', source:'CSUB Work Authorization', url:isp+'/current-students-work-authorization.shtml',
    description:'Learn where to confirm rules for campus jobs, CPT, and OPT.',
    keywords:['work','employment','cpt','opt','internship','internships','campus job','jobs','job','ssn','off campus work','work authorization','paid internship','stem opt'],
    sensitive:true,
    answer:'Ask CSUB International Students & Programs to confirm what work you can do and whether authorization is required before you start. Tell the office whether the opportunity is on campus or off campus, when it starts, and whether it is an internship. CSUB’s Work Authorization page is the starting point for campus jobs and other employment questions.'},
  {id:'community', category:'Campus life', icon:'users', title:'Clubs & campus events', source:'CSUB Runner Sync', url:'https://csub.presence.io/',
    description:'Meet other Roadrunners through clubs and student events.',
    keywords:['club','clubs','events','friends','organization','organizations','community','get involved','runner sync'],
    answer:'Browse Runner Sync for student organizations and upcoming campus activities. Check the event listing for its location, registration details, and whether it is open to all students.'},
  {id:'transport', category:'Campus life', icon:'map', title:'Transportation to campus', source:'CSUB Sustainable Transportation', url:campus+'/sustainability/transportation.shtml',
    description:'Check bus, bicycle, and commute options in Bakersfield.',
    keywords:['bus','transportation','commute','bicycle','bike','transit','get bus','getting around'],
    answer:'CSUB’s transportation page describes public transit, pass information, and bicycling resources. Verify schedules and pass availability before your first commute.'},
  {id:'map', category:'Campus life', icon:'pin', title:'Campus map', source:'Official CSUB Campus Map', url:'https://catalog.csub.edu/general-information/csubcampusmap/',
    description:'Locate buildings and plan your route across campus.',
    keywords:['map','directions','building','where is campus','where is csub','address'],
    answer:'Use the official campus map to locate your classes, student services, and nearby parking before you head to campus. The main campus is at 9001 Stockdale Highway in Bakersfield.'},
  {id:'needs', category:'Wellness', icon:'heart', title:'Essential needs support', source:'CSUB Campus Resources', url:campus+'/students-dependents/campus-resources.shtml',
    description:'Find food, housing, and other resources for basic needs.',
    keywords:['food','pantry','hungry','food insecurity','basic needs','essential needs','housing crisis','childcare'],
    answer:'CSUB’s campus resources directory links to the Essential Needs Resource Center and food security resources. Use the listed campus services to ask what support is available for your circumstances.'},
  {id:'prearrival', category:'Getting started', icon:'plane', title:'Before you arrive', source:'CSUB Post Admission / Pre-Arrival / Arrival', url:prearrival,
    description:'Prepare documents, travel plans, and immigration check-in.',
    keywords:['before i arrive','pre arrival','before arriving','prepare','accepted','admitted','travel to csub','packing','airport'],
    answer:'Read the pre-arrival instructions from CSUB and the messages sent with your admission. Ask the international office which documents you will need for travel and check-in, and confirm your move-in and transportation plans before departure.'},
  {id:'careers', category:'Careers', icon:'briefcase', title:'Career development', source:'CSUB Career Education & Community Engagement', url:campus+'/cece/',
    description:'Explore résumé help and career preparation.',
    keywords:['career','resume','résumé','interview','career fair','cover letter','handshake'],
    answer:'CSUB’s Center for Career Education & Community Engagement is a starting point for career guidance, application materials, and job exploration. Ask International Students & Programs separately about work authorization before beginning employment.'},
];

export const office = {title:'International Students & Programs', url:contact, email:'csubis@csub.edu', phone:'(661) 654-6113'};

export const stages = ['Exploring CSUB', 'Recently admitted', 'Preparing to travel', 'Newly arrived', 'Current student', 'Preparing for graduation'];
export const statuses = ['Not selected', 'F-1', 'J-1', 'Other / unsure'];
export const levels = ['Undergraduate', 'Graduate', 'Other or unsure'];
export const housingOptions = ['On-campus', 'Off-campus', 'Undecided'];
export const interests = ['Immigration', 'Housing', 'Transportation', 'Academics', 'Finances', 'Employment', 'Campus involvement', 'Health and wellness'];
export const checklistNames = ['Before Arrival', 'First 30 Days', 'Current Students', 'Graduates and Career'];
const f1 = 'https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-3';
const f1Address = 'https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2#p-214.2(f)(17)';
const j1 = 'https://j1visa.state.gov/programs/college-and-university-student/';
const work = isp+'/current-students-work-authorization.shtml';
const admissions = isp+'/earn-a-degree/admission-requirements.shtml';
const travel = 'https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-7';
export const federalSources = {
  i94:'https://i94.cbp.dhs.gov/home',
  i94Help:'https://www.help.cbp.gov/s/article/Article-1428',
  studentVisa:'https://travel.state.gov/content/travel/en/us-visas/study/student-visa.html',
  training:'https://www.uscis.gov/policy-manual/volume-2-part-f-chapter-5',
  studentsAndEmployment:'https://www.uscis.gov/working-in-the-united-states/students-and-exchange-visitors/students-and-employment',
  ssn:'https://www.ssa.gov/pubs/EN-05-10181.pdf'
};
export const immigration = [
  {id:'f1-status', title:'Maintain F-1 status', icon:'shield', scope:'F-1', url:f1, source:'USCIS Policy Manual · Courses and Enrollment',
    description:'Maintain a full course of study, keep your passport valid, and engage only in authorized work. Check with your designated school official (DSO) before changing your course load and ask about requirements for reporting a new U.S. address.',
    keywords:['full course','full time','course load','drop classes','drop a class','drop one class','reduce my classes','part time','reduced course','address change','moved','maintain status','remain in status'], sensitive:true},
  {id:'f1-travel', title:'Prepare for international travel', icon:'plane', scope:'F-1', url:travel, source:'USCIS Policy Manual · Absences From the United States',
    description:'Ask your DSO to check your travel endorsement and documents before leaving the United States. Explain any pending applications or OPT plans when asking about reentry.',
    keywords:['travel','reentry','re enter','travel signature','travel endorsement','leave the country','go abroad'], sensitive:true},
  {id:'f1-cpt', title:'Plan a CPT internship', icon:'briefcase', scope:'F-1', url:work, source:'CSUB Work Authorization',
    description:'Curricular Practical Training (CPT) is a form of F-1 work authorization for qualifying curricular experience. Consult CSUB before accepting a start date and wait for the DSO’s authorization before beginning work.',
    keywords:['cpt','curricular practical training','internship authorization'], sensitive:true},
  {id:'f1-opt', title:'Prepare for OPT after graduation', icon:'briefcase', scope:'F-1', url:work, source:'CSUB Work Authorization',
    description:'Optional Practical Training (OPT) can allow eligible F-1 students to work in their field of study. Ask your DSO to review your program end date, recommendation, filing window, and when work may legally begin.',
    keywords:['opt','optional practical training','stem opt','after graduation','post completion','ead'], sensitive:true},
  {id:'j1-sponsor', title:'Coordinate with your J-1 sponsor', icon:'globe', scope:'J-1', url:j1, source:'U.S. Department of State BridgeUSA',
    description:'Contact the sponsor on your DS-2019 for guidance before changing your program, traveling, accepting employment, or starting academic training. Review the BridgeUSA information for college and university students with your sponsor.',
    keywords:['j 1','ds 2019','exchange visa','program sponsor','academic training'], sensitive:true}
];
resources.push(...immigration.map(item => ({...item, category:'Immigration', answer:item.description})),
  {id:'finance', title:'Tuition & financial wellness', category:'Campus life', icon:'wallet', url:campus+'/financial-wellness/',source:'CSUB Financial Wellness',
    description:'Find budgeting help and payment plan resources.',
    keywords:['tuition','fees','payment','budget','finances','money','financial','pay for school'],
    answer:'Check myCSUB for your charges and payment deadlines. CSUB Financial Wellness offers budgeting materials and links to payment plan information.'},
  {id:'admission', title:'International admission requirements', category:'Getting started', icon:'book', url:admissions,source:'CSUB International Admission Requirements',
    description:'Find undergraduate and graduate application requirements.',
    keywords:['admission','admissions','prospective','application','apply to csub','apply for graduate school','transcripts'],
    answer:'Start with CSUB’s international admissions page. Compare the undergraduate and graduate listings, then check program-specific requirements and which transcripts or English proficiency documents you may need.'}
);

export const handshake = 'https://csub.joinhandshake.com/login';
export const jobSearch = campus+'/cece/students-alumni/job-search.shtml';
export const onCampusWork = {
  policy: work,
  f1: 'https://www.ecfr.gov/current/title-8/chapter-I/subchapter-B/part-214/subpart-A/section-214.2#p-214.2(f)(9)(i)',
  j1: 'https://www.ecfr.gov/current/title-22/chapter-I/subchapter-G/part-62/subpart-B/section-62.23#p-62.23(g)',
  letter: isp+'/current-students-letter-requests.shtml'
};
const renting = isp+'/study-at-csub/planning-living-arrangements.shtml';

export const tasks = [
  {id:'apply', group:'Before Arrival', title:'Review international admission requirements', detail:'Find the undergraduate or graduate application requirements for your program.', url:admissions, topic:'Campus', interest:'Academics', phases:['Exploring CSUB']},
  {id:'program', group:'Before Arrival', title:'Identify your visa or exchange pathway', detail:'Ask the international office which documents and visa guidance apply to your program.', url:contact, topic:'Immigration', interest:'Immigration', phases:['Exploring CSUB','Recently admitted']},
  {id:'documents', group:'Before Arrival', title:'Review your arrival documents', detail:'Confirm your travel and check-in documents with the international office.', url:prearrival, topic:'Immigration', interest:'Immigration', phases:['Recently admitted','Preparing to travel']},
  {id:'housing', group:'Before Arrival', title:'Arrange your housing', detail:'Review campus housing options or confirm an off-campus address.', url:campus+'/housing/', topic:'Campus', interest:'Housing', phases:['Recently admitted','Preparing to travel']},
  {id:'insurance', group:'Before Arrival', title:'Confirm health insurance', detail:'Check your CSUB email for the international student coverage instructions.', url:arrival, topic:'Campus', interest:'Health and wellness', phases:['Recently admitted','Preparing to travel']},
  {id:'ride', group:'Before Arrival', title:'Plan your trip to Bakersfield', detail:'Confirm your airport transfer or other transportation before arrival.', url:isp+'/study-at-csub/traveling-us.shtml', topic:'Campus', interest:'Transportation', phases:['Preparing to travel']},
  {id:'checkin', group:'First 30 Days', title:'Complete immigration check-in', detail:'Follow your program’s check-in and I-94 submission instructions as soon as they apply.', url:prearrival, topic:'Immigration', interest:'Immigration', priority:true},
  {id:'orientation', group:'First 30 Days', title:'Attend international orientation', detail:'Check your university email for the date, location, and registration details.', url:arrival, topic:'Immigration', interest:'Immigration', priority:true},
  {id:'advising', group:'First 30 Days', title:'Meet your academic advisor', detail:'Review holds in myCSUB and plan your first semester courses.', url:arrival, topic:'Campus', interest:'Academics'},
  {id:'fees', group:'First 30 Days', title:'Confirm your tuition and payment dates', detail:'Check charges and deadlines before the term starts using your myCSUB account.', url:arrival, topic:'Campus', interest:'Finances'},
  {id:'community', group:'First 30 Days', title:'Find a club or campus event', detail:'Explore groups and upcoming activities in Runner Sync.', url:'https://csub.presence.io/', topic:'Campus', interest:'Campus involvement'},
  {id:'load', group:'Current Students', title:'Verify your full course of study', detail:'Ask your DSO before dropping classes or reducing your course load.', url:f1, scope:'F-1', topic:'Immigration', interest:'Immigration', priority:true},
  {id:'address', group:'Current Students', title:'Check your U.S. address on record', detail:'If you move, contact your DSO about reporting your new address.', url:f1Address, scope:'F-1', topic:'Immigration', interest:'Immigration'},
  {id:'sponsor', group:'Current Students', title:'Keep your exchange sponsor’s contact information handy', detail:'Contact your sponsor before travel, employment, or changes to your program.', url:j1, scope:'J-1', topic:'Immigration', interest:'Immigration', priority:true},
  {id:'campus-job', group:'Current Students', title:'Review on-campus work requirements', detail:'Confirm the job qualifies, what hours are allowed, and what paperwork you need before starting.', url:work, topic:'Immigration', interest:'Employment', optional:true},
  {id:'cpt', group:'Current Students', title:'Review CPT before starting an internship', detail:'Ask your DSO whether your role can qualify and wait for authorization.', url:work, scope:'F-1', topic:'Immigration', interest:'Employment', optional:true},
  {id:'study-support', group:'Current Students', title:'Find academic support for this term', detail:'Use advising, tutoring, or writing support to stay on track.', url:campus+'/advising/academic-resources.shtml', topic:'Campus', interest:'Academics'},
  {id:'plan-end', group:'Graduates and Career', title:'Confirm your options after program completion', detail:'Ask about departure, continued study, transfer, or authorized work based on your status.', url:contact, topic:'Immigration', interest:'Immigration', priority:true},
  {id:'graduation', group:'Graduates and Career', title:'Check graduation application deadlines', detail:'Confirm your application deadline and outstanding degree requirements with the Registrar and your advisor.', url:campus+'/registrar/', topic:'Campus', interest:'Academics'},
  {id:'opt', group:'Graduates and Career', title:'Discuss OPT with your DSO', detail:'Review your end date, filing plan, and work authorization before starting employment.', url:work, scope:'F-1', topic:'Immigration', interest:'Employment', optional:true},
  {id:'academic-training', group:'Graduates and Career', title:'Ask your sponsor about academic training', detail:'If interested, confirm the process and timing with the sponsor listed on your DS-2019.', url:j1, scope:'J-1', topic:'Immigration', interest:'Employment', optional:true},
  {id:'career-prep', group:'Graduates and Career', title:'Prepare your résumé and job search', detail:'Review résumé support and career coaching through CSUB Career Education and Community Engagement.', url:jobSearch, topic:'Campus', interest:'Employment'}
];

resources.push(
  {id:'offcampus-housing', title:'Off-campus housing options', category:'Campus life', icon:'home', url:renting, source:'CSUB Planning Living Arrangements',
    description:'Compare renting a room, finding an apartment, or arranging a homestay.',
    keywords:['off campus housing','off campus apartment','homestay','renting'],
    answer:'Use CSUB’s living-arrangements guide to compare apartments, room rentals, and homestays. Verify the current rent, deposit terms, and transportation options directly.'},
  {id:'campus-work', title:'Find on-campus jobs', category:'Careers', icon:'briefcase', url:jobSearch, source:'CSUB Career Education Job Search',
    description:'Explore Student Assistant postings on CSUB’s Handshake portal.',
    keywords:['on campus job','on campus jobs','on campus work','student assistant','campus jobs','campus job'],
    sensitive:true,
    answer:'Use CSUB’s Career Education job search page to sign in to Handshake and look for on-campus Student Assistant postings. Confirm the role, start date, and hour limits with your international advisor or J-1 sponsor before starting.'}
);

export const updates = [
  {id:'spring-2027-orientation-v1', scope:'Degree students', stage:'Newly arrived', type:'CSUB announcement', date:'January 22, 2027',
    title:'Spring 2027 international orientation',
    summary:'CSUB lists Friday, January 22, 2027 for required in-person international orientation for new degree-seeking students. Confirm the location and schedule with the university. Exchange students should check their program’s instructions.',
    source:'CSUB International New Student Orientation', url:isp+'/earn-a-degree/new-student-orientation.shtml'},
  {id:'enrollment-v1', scope:'F-1', stage:'Current student', type:'Enrollment',
    title:'Check your status before changing classes',
    summary:'Ask your DSO to check your course load before you drop a class or move to part-time enrollment.',
    source:'USCIS Policy Manual · Courses and Enrollment', url:f1},
  {id:'work-v1', scope:'F-1', stage:'Preparing for graduation', type:'Work authorization',
    title:'Review CPT and OPT before accepting a start date',
    summary:'Check CSUB’s authorization process before starting an internship or promising an employer when you can begin.',
    source:'CSUB Work Authorization', url:work},
  {id:'arrival-v1', scope:'All students', stage:'Newly arrived', type:'Arrival',
    title:'Confirm international orientation and check-in',
    summary:'Review the CSUB post-arrival checklist, then check your university email for your orientation and immigration check-in instructions.',
    source:'CSUB Post-Arrival Checklist', url:arrival},
  {id:'travel-v2', scope:'F-1', stage:'Current student', type:'Travel',
    title:'Review travel documents before leaving the U.S.',
    summary:'Ask your DSO to review your Form I-20 travel signature and any other documents you may need for reentry.',
    source:'USCIS Policy Manual · Absences From the United States', url:travel},
  {id:'i94-v1', scope:'All students', stage:'Newly arrived', type:'Arrival record',
    title:'Check the information on your I-94 after entry',
    summary:'Retrieve your official arrival record from U.S. Customs and Border Protection. Ask your campus international advisor if the record appears incorrect or you need help interpreting it.',
    source:'U.S. Customs and Border Protection · I-94', url:federalSources.i94},
  {id:'exchange-v1', scope:'J-1', stage:'Current student', type:'Exchange',
    title:'Check J-1 program changes with your sponsor',
    summary:'Contact the sponsor listed on your DS-2019 before changing your study plans or starting academic training.',
    source:'U.S. Department of State BridgeUSA', url:j1}
];

export const primaryPrompts = [
  {icon:'home', label:'Housing options', question:'How do I find housing at CSUB?'},
  {icon:'shield', label:'Maintaining status', question:'How do I maintain my student status?'},
  {icon:'plane', label:'Arrival checklist', question:'What should I do when I arrive at CSUB?'},
  {icon:'briefcase', label:'CPT & OPT', question:'What should I know about CPT and OPT?'}
];

export const calendar = campus+'/calendars/academic-calendar-2026-2027.shtml';
const degreeDates = isp+'/earn-a-degree/dates-and-deadlines.shtml';
const exchangeDates = isp+'/study-at-csub/dates-and-deadlines.shtml';
const orientation = isp+'/earn-a-degree/new-student-orientation.shtml';
export const importantDates = [
  {date:'2027-01-15', label:'JAN', day:'15', term:'Spring 2027', audience:'Exchange', title:'Tuition and medical insurance fee deadline', detail:'Published for Semester at CSUB and exchange students.', url:exchangeDates, source:'CSUB exchange dates'},
  {date:'2027-01-21', label:'JAN', day:'21', term:'Spring 2027', audience:'Degree students', title:'Tuition and medical insurance fee due', detail:'Check your account and the international degree calendar for payment instructions.', url:degreeDates, source:'CSUB international degree dates'},
  {date:'2027-01-22', label:'JAN', day:'22', term:'Spring 2027', audience:'Degree students', title:'International student orientation', detail:'CSUB lists in-person orientation for new international degree students. Confirm the schedule with the international office.', url:orientation, source:'CSUB international orientation'},
  {date:'2027-01-25', label:'JAN', day:'25', term:'Spring 2027', audience:'All students', title:'First day of spring classes', detail:'Check your course schedule and the academic calendar for exceptions.', url:calendar, source:'CSUB academic calendar'},
  {date:'2027-06-01', label:'JUN', day:'01', term:'Fall 2027', audience:'Undergraduate', title:'International undergraduate application and document deadline', detail:'Graduate application deadlines vary by program. Check the requirements for your intended program.', url:degreeDates, source:'CSUB international degree dates'}
];

resources.push(
  {id:'undergrad-advising', title:'Undergraduate advising', category:'Academics', icon:'book', url:campus+'/advising/',source:'CSUB Undergraduate Advising',
    description:'Find your assigned advisor and undergraduate degree planning resources.',
    keywords:['undergraduate advisor','undergraduate advising','degree planning'],
    answer:'Undergraduate students can find their assigned staff advisor and contact details in myCSUB. Your advisor can help you plan courses and connect with academic resources.'},
  {id:'grad-center', title:'Graduate Student Center', category:'Academics', icon:'book', url:campus+'/graduatestudentcenter/index.shtml',source:'CSUB Graduate Student Center',
    description:'Explore program advising, graduate orientation, and workshops.',
    keywords:['graduate student center','graduate advising','grad advisor','graduate advisor','graduate program director','graduate support'],
    answer:'The Graduate Student Center can direct you to graduate advising, orientation, and workshops. Contact your program director or assigned faculty advisor for program-specific course planning.'},
  {id:'tuition', title:'Tuition and fees', category:'Finances', icon:'wallet', url:campus+'/student-financial/tuition-fees/index.shtml',source:'CSUB Student Financial Services',
    description:'Review published fee schedules for your term and program.',
    keywords:['fee schedule','international tuition','tuition cost','tuition fees','tuition and fees'],
    answer:'Open the CSUB tuition and fees page and choose your term and student category. The university lists estimated fees and may revise them. Check your official balance and deadlines in myCSUB.'},
  {id:'payment-plans', title:'Payment plans', category:'Finances', icon:'wallet', url:campus+'/financial-wellness/payment-plans.shtml',source:'CSUB Financial Wellness',
    description:'Learn how to review a university payment plan.',
    keywords:['payment plan','installments','payment options'],
    answer:'CSUB Financial Wellness links to payment plan instructions. Confirm current eligibility and enrollment steps with Student Financial Services.'},
  {id:'counseling', title:'Counseling & adjustment support', category:'Wellness', icon:'heart', url:campus+'/counselingcenter/',source:'CSUB Counseling Center',
    description:'Find support for homesickness, academic stress, and adjusting to campus.',
    keywords:['homesick','homesickness','culture shock','adjustment','counseling','lonely','stress','mental health'],
    answer:'If you are dealing with homesickness or the stress of adjusting to life at CSUB, the Counseling Center offers services for enrolled students. Clubs and events on Runner Sync can also help you meet other students.'}
);
resources.find(item => item.id === 'finance').category = 'Finances';
categories.push('Finances');
