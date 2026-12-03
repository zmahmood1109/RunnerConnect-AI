import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { findAnswer, reply, validProfile } from '../assistant.js';
import { makeServer } from '../server.js';
import { checklistNames, federalSources, importantDates, resources, stages, tasks, updates } from '../public/data.js';
import { campusOptions, universities } from '../public/campuses.js';
import { campusContent } from '../public/campus-content.js';
import { checklistTasks, defaultChecklist, normalizeProfile, recommendedResources, recommendedTasks } from '../public/journey.js';

test('immigration guidance distinguishes F-1 from J-1', () => {
  const question = 'Can I drop a class?';
  const f1 = findAnswer(question, '', {status:'F-1'});
  const j1 = findAnswer(question, '', {status:'J-1'});
  assert.match(f1.answer, /full course of study/i);
  assert.match(j1.answer, /sponsor/i);
  assert.doesNotMatch(j1.answer, /Form I-20/);
  assert.equal(f1.sensitive, true);
  assert.ok(f1.sources.some(source => source.url.includes('contact-international-students')));
});

test('CPT and OPT are separate and the J-1 response points to academic training', () => {
  const question = 'What is the difference between CPT and OPT?';
  const f1 = findAnswer(question, '', {status:'F-1'});
  assert.match(f1.answer, /Curricular Practical Training/);
  assert.match(f1.answer, /Optional Practical Training/);
  const j1 = findAnswer(question, '', {status:'J-1'});
  assert.match(j1.answer, /academic training/i);
  assert.doesNotMatch(j1.answer, /Curricular Practical Training/);
});

test('next-step guidance uses the student stage and academic level', () => {
  const prospect = findAnswer('What are my next steps?', '', {stage:'Exploring CSUB',level:'Graduate'});
  const arrival = findAnswer('What are my next steps?', '', {stage:'Newly arrived'});
  assert.match(prospect.answer, /specific graduate program/);
  assert.match(arrival.answer, /post-arrival checklist/);
  assert.deepEqual(validProfile({status:'wrong',level:'Graduate',name:'Private name'}), {status:'',stage:'',level:'Graduate'});
});

test('source retrieval covers common questions, follow-ups, and unknown topics', () => {
  assert.match(findAnswer('How do I find housing?').answer, /residence halls/);
  assert.match(findAnswer('Where do I start?', 'How do I find housing?').answer, /residence halls/);
  assert.match(findAnswer('Can you check my car engine?').answer, /couldn’t match/);
  assert.match(findAnswer('Where can I find a payment plan?').answer, /payment plan/i);
});

test('the model rewrites only eligible sourced guidance and failures fall back', async () => {
  let calls = 0;
  const request = async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(options.body);
    assert.equal(body.store, false);
    const input = JSON.parse(body.input);
    assert.ok(!Object.hasOwn(input, 'previousQuestion'));
    assert.equal(input.journey.level, 'Undergraduate');
    assert.match(input.guidance[0].answer, /Residence Life/);
    return Response.json({status:'completed', output:[{type:'message',content:[{type:'output_text',text:'Explore CSUB Student Housing.'}]}]});
  };
  const options = {key:'test-key',model:'test-model',request,profile:{level:'Undergraduate',status:'F-1'}};
  const housing = await reply('How do I find housing?', 'Earlier question about immigration documents', options);
  assert.equal(housing.mode, 'generative');
  assert.equal(housing.answer, 'Explore CSUB Student Housing.');
  assert.match(housing.sources[0].url, /csub.edu\/housing/);
  assert.equal((await reply('Can I drop a class?', '', options)).mode, 'local');
  assert.equal(calls, 1);
  assert.equal((await reply('Where can I find housing?', '', {...options,request:async () => new Response(null,{status:429})})).mode, 'local');
});

test('OpenAI failures preserve verified links and surface safe diagnostics', async () => {
  const question = 'How do I find housing?';
  const options = {key:'test-key',model:'gpt-6.1-terra',campusId:'long-beach'};
  const local = await reply(question, '', {campusId:options.campusId});
  const failures = [
    [() => new Response('private provider error details', {status:401}), 'invalid-api-key'],
    [() => Response.json({error:{code:'insufficient_quota'}}, {status:429}), 'api-quota'],
    [() => Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Visit https://unverified.example/.'}]}]}), 'unusable-reply']
  ];
  for (const [request, reason] of failures) {
    assert.deepEqual(await reply(question, '', {...options,request}), {...local,fallbackReason:reason});
  }
});

test('content identifiers are unique and stages and dates are consistent', () => {
  for (const list of [resources, tasks, updates]) assert.equal(new Set(list.map(item => item.id)).size, list.length);
  for (const item of tasks) {
    assert.ok(checklistNames.includes(item.group), item.id);
    for (const phase of item.phases ?? []) assert.ok(stages.includes(phase), item.id);
  }
  for (const item of [...resources, ...tasks, ...updates, ...importantDates]) assert.equal(new URL(item.url).protocol, 'https:');
  assert.deepEqual(importantDates.map(item => item.date), importantDates.map(item => item.date).toSorted());
});

test('onboarding produces relevant tasks and recommendations for every stage', () => {
  const expected = ['Before Arrival','Before Arrival','Before Arrival','First 30 Days','Current Students','Graduates and Career'];
  for (const [index, stage] of stages.entries()) {
    const profile = normalizeProfile({stage,level:'Graduate',housing:'Off-campus',status:'F-1',interests:['Housing','Academics','Employment','invalid']});
    assert.equal(defaultChecklist(profile), expected[index]);
    const [next] = recommendedTasks(profile, new Set());
    assert.equal(next.group, expected[index]);
    assert.ok(!recommendedTasks(profile, new Set([next.id])).some(task => task.id === next.id));
    const recommended = recommendedResources(profile).map(item => item.id);
    assert.ok(recommended.includes('offcampus-housing'));
    assert.ok(recommended.includes('grad-center'));
  }
  const j1 = normalizeProfile({status:'J-1',stage:'Current student'});
  assert.ok(checklistTasks('Current Students', j1).some(task => task.id === 'sponsor'));
  assert.ok(!checklistTasks('Current Students', j1).some(task => task.id === 'cpt'));
  assert.equal(normalizeProfile({stage:'During your studies'}).stage, 'Current student');
});

test('all 22 CSU universities and the Maritime location use their own campus links', () => {
  assert.equal(universities.length, 22);
  assert.equal(campusOptions.length, 23);
  assert.equal(new Set(campusOptions.map(campus => campus.id)).size, 23);
  for (const campus of campusOptions) {
    const content = campusContent(campus.id, 'F-1');
    assert.equal(content.campus.id, campus.id);
    for (const field of ['advising','admissions','arrival','calendar','jobs','housing','academics','life']) {
      assert.equal(new URL(campus[field]).protocol, 'https:', campus.name + ' ' + field);
    }
    for (const item of [...content.resources, ...content.tasks, ...content.updates, ...content.immigration]) {
      assert.equal(new URL(item.url).protocol, 'https:', campus.name + ' ' + item.id);
      assert.ok(!item.url.includes('faq_f_reentry.pdf'));
      if (campus.id !== 'bakersfield') assert.ok(!new URL(item.url).hostname.endsWith('csub.edu'), campus.name + ' ' + item.id);
    }
  }
  assert.notEqual(campusContent('northridge','F-1').checkin, campusContent('northridge','J-1').checkin);
  assert.equal(campusContent('long-beach').dates[0].date, '2027-01-19');
  assert.match(campusContent('long-beach').jobPortal, /careerlink/);
});

test('assistant uses campus-specific sources and direct federal links', () => {
  const campus = 'san-diego';
  assert.match(findAnswer('How can I find on-campus jobs?', '', {status:'F-1'}, campus).sources[0].url, /career.sdsu.edu/);
  assert.match(findAnswer('I want to travel internationally', '', {status:'F-1'}, campus).sources[0].url, /uscis\.gov\/policy-manual/);
  const i94 = findAnswer('Where do I download my I-94?', '', {}, campus);
  assert.equal(i94.sources[0].url, federalSources.i94);
  assert.ok(i94.sources.some(source => source.url.includes('sdsu.edu')));
  assert.match(findAnswer('How can I find on-campus jobs?', '', {status:'J-1'}).answer, /advance written approval/);
});

test('the HTTP app serves its assets and validates assistant requests', async t => {
  const server = makeServer({key:''});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = body => fetch(base + '/api/chat', {method:'POST',headers:{'Content-Type':'application/json'},body});
  const home = await fetch(base);
  assert.match(await home.text(), /RunnerConnect AI/);
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const asset = await fetch(base + '/assets/california-flag.jpg', {method:'HEAD'});
  assert.equal(asset.headers.get('content-type'), 'image/jpeg');
  assert.ok(Number(asset.headers.get('content-length')) > 0);
  assert.equal((await fetch(base + '/assets/oswald.woff2', {method:'HEAD'})).headers.get('content-type'), 'font/woff2');
  assert.deepEqual(await (await fetch(base + '/api/config')).json(), {generative:false});
  const result = await post(JSON.stringify({question:'What about OPT?', profile:{status:'J-1'}}));
  assert.equal(result.status, 200);
  assert.match((await result.json()).answer, /academic training/i);
  const localized = await post(JSON.stringify({question:'What do I do for orientation?', campusId:'long-beach'}));
  assert.ok((await localized.json()).sources.some(source => source.url.includes('csulb.edu')));
  assert.equal((await post('{')).status, 400);
  assert.equal((await post(JSON.stringify({question:' '.repeat(20)}))).status, 400);
  assert.equal((await post(JSON.stringify({question:'x'.repeat(501)}))).status, 400);
  assert.equal((await post(JSON.stringify({question:'x'.repeat(8192)}))).status, 413);
  assert.equal((await fetch(base + '/api/chat')).status, 405);
  assert.equal((await fetch(base + '/server.js')).status, 404);
  assert.equal((await fetch(base + '/.env')).status, 404);
});

test('the OpenAI HTTP path follows the selected campus and keeps official citations', async t => {
  const campuses = [];
  const server = makeServer({key:'local-test-secret', model:'gpt-6.1-terra',request:async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer local-test-secret');
    const payload = JSON.parse(options.body);
    assert.deepEqual(payload.reasoning, {effort:'low'});
    const input = JSON.parse(payload.input);
    assert.equal(input.journey.stage, 'Exploring the selected campus');
    assert.equal('status' in input.journey, false);
    campuses.push(input.campus);
    return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Start with the housing office at ' + input.campus + '.'}]}]});
  }});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const ask = async (campusId, question) => {
    const response = await fetch(base + '/api/chat', {
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({campusId,question,profile:{stage:'Exploring CSUB',status:'F-1'}})
    });
    return response.json();
  };
  assert.deepEqual(await (await fetch(base + '/api/config')).json(), {generative:true});
  const longBeach = await ask('long-beach', 'How do I find housing?');
  const sanDiego = await ask('san-diego', 'How do I find housing?');
  assert.deepEqual(campuses, ['Cal State Long Beach','San Diego State']);
  assert.equal(longBeach.mode, 'generative');
  assert.match(longBeach.answer, /Long Beach/);
  assert.equal(longBeach.sources[0].url, 'https://housing.csulb.edu/');
  assert.equal(sanDiego.mode, 'generative');
  assert.match(sanDiego.answer, /San Diego State/);
  assert.equal(sanDiego.sources[0].url, 'https://housing.sdsu.edu/');
  const immigration = await ask('san-diego', 'Where can I get my I-94?');
  assert.equal(immigration.mode, 'local');
  assert.equal(immigration.sources[0].url, federalSources.i94);
  assert.equal(campuses.length, 2);
});
