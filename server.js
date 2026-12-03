import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { loadEnvFile } from 'node:process';
import { pathToFileURL } from 'node:url';
import { reply } from './assistant.js';

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/data.js', ['data.js', 'text/javascript; charset=utf-8']],
  ['/campuses.js', ['campuses.js', 'text/javascript; charset=utf-8']],
  ['/campus-content.js', ['campus-content.js', 'text/javascript; charset=utf-8']],
  ['/journey.js', ['journey.js', 'text/javascript; charset=utf-8']],
  ['/icons.js', ['icons.js', 'text/javascript; charset=utf-8']],
  ['/assets/california-flag.jpg', ['assets/california-flag.jpg', 'image/jpeg']],
  ['/assets/runner.svg', ['assets/runner.svg', 'image/svg+xml']],
  ['/assets/oswald.woff2', ['assets/oswald.woff2', 'font/woff2']],
  ['/assets/open-sans.woff2', ['assets/open-sans.woff2', 'font/woff2']]
]);

function json(response, status, data) {
  response.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  response.end(JSON.stringify(data));
}

async function readBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({destroyOnReturn:false})) {
    size += chunk.length;
    if (size > 8192) {
      request.resume();
      throw Object.assign(new Error('Message exceeds the request limit.'), {status:413});
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export function makeServer({
  key = process.env.RUNNERCONNECT_ENABLE_OPENAI === 'true' ? process.env.OPENAI_API_KEY?.trim() : '',
  model = process.env.OPENAI_MODEL?.trim() || 'gpt-6.1-terra',
  request: providerRequest
} = {}) {
  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");

    const pathname = (request.url ?? '/').split('?')[0];
    if (pathname === '/api/chat') {
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        return json(response, 405, {error:'Use POST to ask a question.'});
      }
      if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
        return json(response, 415, {error:'Send the question as JSON.'});
      }
      if (Number(request.headers['content-length']) > 8192) {
        return json(response, 413, {error:'Message exceeds the request limit.'});
      }
      try {
        const body = await readBody(request);
        const question = typeof body?.question === 'string' ? body.question.trim() : '';
        const previousQuestion = typeof body?.previousQuestion === 'string' ? body.previousQuestion.slice(0, 500) : '';
        if (!question || question.length > 500) return json(response, 400, {error:'Enter a question between 1 and 500 characters.'});
        return json(response, 200, await reply(question, previousQuestion, {key, model, request:providerRequest, profile:body.profile, campusId:body.campusId}));
      } catch (error) {
        return json(response, error.status ?? 400, {error:error.status === 413 ? error.message : 'The question could not be read. Please try again.'});
      }
    }
    if (pathname === '/api/config' && request.method === 'GET') {
      return json(response, 200, {generative: Boolean(key)});
    }
    const file = files.get(pathname);
    if (!file) return json(response, 404, {error:'Page not found.'});
    if (!['GET','HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD');
      return json(response, 405, {error:'Method not allowed.'});
    }
    try {
      const content = await readFile(new URL('public/' + file[0], import.meta.url));
      response.writeHead(200, {'Content-Type':file[1], 'Content-Length':content.length, 'Cache-Control':'no-cache'});
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch {
      json(response, 500, {error:'This file is temporarily unavailable.'});
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    loadEnvFile(new URL('.env', import.meta.url));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const host = process.env.HOST || '127.0.0.1';
  const port = Number(process.env.PORT || 4173);
  makeServer().listen(port, host, () => console.log('RunnerConnect AI running at http://' + host + ':' + port));
}
