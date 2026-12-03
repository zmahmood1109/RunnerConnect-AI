# RunnerConnect AI

**Your International Student Companion across the CSU system**  
Individual final project for MGMT 6770 · AI Business Solution Studio  
California State University, Bakersfield

## Run locally

Requires Node.js 22 or later. Only the browser and Node.js are needed to run the default version.

```sh
node server.js
```

Open [RunnerConnect AI](http://127.0.0.1:4173). Set `PORT` before starting the server if 4173 is occupied.

Run the automated checks from this directory.

```sh
node --test
```

## Student workflows

- **Campus selection** defaults to Bakersfield and supports all 22 CSU universities, with Cal Poly Maritime Academy shown as a separate Solano location within Cal Poly. Changing campus switches arrival instructions, advising, job search, housing, tuition, and calendars. The campus menu remains available after onboarding. [CSU campus directory](https://www.calstate.edu/attend/campuses)
- **Onboarding and My Journey** collect student stage, academic level, housing situation, interests, and optional immigration status. The dashboard recommends tasks, resources, and next steps based on these choices. My Journey has four independent checklist views covering Before Arrival, First 30 Days, Current Students, and Graduates and Career.
- **AI Assistant** retrieves curated guidance with citation links in key-free mode. Set a stage and ask “What are my next steps?” or ask about arrival, immigration, housing, finances, academics, campus jobs, or work authorization.
- **Immigration and Visa** links to campus procedures, the USCIS Policy Manual, the CBP I-94 portal and help center, the Department of State, and federal regulations.
- **On-Campus Work** explains F-1 and J-1 requirements, work-hour restrictions, and hiring steps. The job button follows the selected campus. Bakersfield uses CSUB Handshake and Long Beach links to CareerLINK.
- **Updates** tracks explicit review acknowledgments and the date of review. Opening a source leaves its review status unchanged. Students can undo acknowledgments.
- **Important Dates** links every campus to its official calendar, orientation, and admissions information. Selected confirmed milestones are displayed directly. The lists are curated and do not sync to university systems.
- **Talk to Advisor** is the primary homepage action. It links to the selected campus’s international advising office. Bakersfield also exposes its confirmed phone and email actions.

Use a campus advisor or your J-1 sponsor for decisions about a specific immigration situation. The project does not access student records or determine eligibility.

## Free mode and optional OpenAI setup

RunnerConnect uses free, locally curated guidance by default, even when a key is saved. In this mode the app makes no OpenAI API requests.

1. Create a project API key and confirm that the project has access to the Responses API and available API billing or credits. [OpenAI API keys](https://platform.openai.com/api-keys) · [API billing](https://platform.openai.com/settings/organization/billing/overview)
2. Create a private local `.env` beside `server.js`. Run `(umask 077; cp -n .env.example .env)` if the file doesn't exist. Fill in `OPENAI_API_KEY` and set `RUNNERCONNECT_ENABLE_OPENAI=true` to explicitly enable live requests. Keep this file out of shared copies. Environment variables take precedence over the file. The default is `gpt-6.1-terra`. Set `OPENAI_MODEL` to use a different Responses-compatible model. [OpenAI model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-terra)
3. Restart the server with `node server.js`. In AI Assistant, choose **Cal State Long Beach** and click **Housing options**. Look for **RunnerConnect · OpenAI** and a Long Beach housing source. Select a different campus and repeat to compare.
4. Ask **Where can I get my I-94?** to check the curated immigration path. It returns the official CBP links and arrival guidance for the selected campus.

An **OpenAI configured** header indicates that the server has a key. The **RunnerConnect · OpenAI** reply label confirms a successful model response. API or billing errors are shown alongside the curated fallback. RunnerConnect supplies source links from its campus and federal resource data. If a model reply contains a URL, the app shows the curated reply. Immigration, work authorization, and other sensitive paths use curated guidance.

The browser stores journey preferences, task progress, and update acknowledgments per campus. Chat history is held in this tab’s memory and clears when the campus changes. With generative mode enabled, eligible questions, the campus name, and basic journey selections may be sent to OpenAI. The interface reminds students to keep identifying numbers and passport details out of chat.

## Project files

- `public/app.js` and `public/styles.css` implement the responsive interface.
- `public/campuses.js` lists official campus pages. `public/campus-content.js` applies campus-specific procedures, links, and dates. `public/data.js` contains Bakersfield and shared federal guidance. Give materially revised reminders new versioned IDs so students can acknowledge the changes.
- `public/journey.js` matches onboarding choices to resources and tasks.
- `server.js` serves the app and validates chat requests. `assistant.js` implements retrieval, context selection, and optional rewriting.
- `test/runnerconnect.test.js` checks onboarding logic, campus isolation, federal sources, retrieval, provider fallback, content consistency, and the HTTP interface.

## Visual identity

Oswald and Open Sans are bundled locally with their respective Open Font Licenses in `public/assets/`. The palette uses CSUB’s primary blue `#003594`, gold `#FFC72C`, and dark blue `#001A70`. [CSUB fonts](https://www.csub.edu/brand/university-visual-identity/fonts.shtml) · [CSUB colors](https://www.csub.edu/brand/university-visual-identity/colors.shtml)

The homepage uses California’s Bear Flag, saved locally as `public/assets/california-flag.jpg`. [California State Capitol Museum](https://capitolmuseum.ca.gov/state-symbols/flag/)

## Project goals

RunnerConnect is designed to make university services easier to find, help students take the next step on their own, and make it easier to reach the right advisor. A pilot would be needed to measure effects on satisfaction, repeated inquiries, engagement, belonging, and retention.
