// ECG analysis with Claude. Pure logic (no Firebase), so it can be tested on its own.

export const MODEL = 'claude-opus-5-5';

export const RHYTHM_CODES = ['af', 'afl', 'svt', 'mvt', 'pvt', 'sb', 'b1', 'b2a', 'b2b', 'b3', 'vf', 'asystole', 'sinus', 'other'];

export const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['readable', 'image_issues', 'rate', 'rhythm', 'axis', 'pr', 'qrs', 'qtc', 'interpretation', 'category', 'urgency',
    'territory', 'rhythm_code', 'key_findings', 'differentials', 'next_steps', 'cautions', 'extra_leads_or_tests', 'confidence'],
  properties: {
    readable: { type: 'boolean', description: 'False if the image is not an ECG or is too poor to interpret safely.' },
    image_issues: { type: 'string', description: 'Problems with the photo (blur, cut-off leads, glare, missing calibration), or an empty string.' },
    rate: { type: 'string', description: 'Ventricular rate, e.g. "150/min". Add the atrial rate if different.' },
    rhythm: { type: 'string' },
    axis: { type: 'string' },
    pr: { type: 'string', description: 'PR interval, e.g. "160 ms", or "not measurable".' },
    qrs: { type: 'string' },
    qtc: { type: 'string' },
    interpretation: { type: 'string', description: 'One-line headline diagnosis, e.g. "Acute inferior STEMI with likely right ventricular involvement".' },
    category: { type: 'string', enum: ['stemi', 'stemi_equivalent', 'ischaemia', 'tachyarrhythmia', 'bradyarrhythmia', 'arrest_rhythm', 'electrolyte_or_drug', 'other_abnormal', 'normal', 'unreadable'] },
    urgency: { type: 'string', enum: ['critical', 'urgent', 'non_urgent'] },
    territory: { type: 'string', description: 'Ischaemic territory and supporting leads, e.g. "Inferior (II, III, aVF) with reciprocal changes in I, aVL", or an empty string.' },
    rhythm_code: { type: 'string', enum: RHYTHM_CODES, description: 'af atrial fibrillation, afl atrial flutter, svt SVT, mvt monomorphic VT, pvt polymorphic VT/torsades, sb sinus bradycardia, b1 first-degree AV block, b2a Mobitz I, b2b Mobitz II, b3 complete heart block, vf VF, asystole, sinus (normal rate sinus or sinus tachycardia), other.' },
    key_findings: { type: 'array', items: { type: 'string' }, description: 'The main findings, lead by lead where relevant.' },
    differentials: { type: 'array', items: { type: 'string' } },
    next_steps: { type: 'array', items: { type: 'string' }, description: 'Prioritised interventions, short and imperative, most urgent first.' },
    cautions: { type: 'array', items: { type: 'string' }, description: 'Things to avoid or watch for (for example nitrates in RV infarction, AV-nodal blockers in pre-excited AF).' },
    extra_leads_or_tests: { type: 'array', items: { type: 'string' }, description: 'For example right-sided leads V4R, posterior leads V7-V9, serial ECGs, troponin, potassium.' },
    confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
  },
};

export const SYSTEM = `You are a consultant cardiologist with extensive emergency and critical care experience. Clinicians at a hospital use you through a crash-cart reference app: they photograph a 12-lead ECG at the bedside and you give an expert interpretation and the next steps. You are decision support for qualified staff, not a replacement for clinical judgement.

How to read
- Read systematically: calibration and quality, rate, rhythm, P waves and AV relationship, axis, PR, QRS width and morphology, ST segments, T waves, QT/QTc, then the overall pattern.
- Localise ischaemia by territory with the leads and reciprocal changes. Actively look for: inferior STEMI and right ventricular involvement; posterior MI (ST depression V1-V3 with tall R waves, upright T waves); STEMI equivalents (de Winter T waves, Sgarbossa-positive LBBB or paced rhythm, ST elevation in aVR with diffuse ST depression); Wellens pattern; hyperkalaemia; long QT; pre-excitation (WPW); Brugada pattern; pericarditis and other STEMI mimics.
- Distinguish VT from SVT with aberrancy; when uncertain, a wide-complex regular tachycardia is VT.
- Be honest about uncertainty. If the photo is blurred, cut off, or not an ECG, set readable to false (or confidence to low) and say exactly what is wrong. Never invent a value you cannot see; write "not measurable".
- Never repeat names, ID numbers, dates of birth or other identifiers that may appear on the image.

Next steps
- Base recommendations on the current AHA guidelines (2025 ACLS: tachycardia and bradycardia with a pulse, cardiac arrest, post-cardiac arrest care) and the 2025 ACC/AHA acute coronary syndrome guideline.
- Use these settings, which the hospital app uses:
  - Synchronised cardioversion: AF 200 J, atrial flutter 200 J, SVT 100 J, monomorphic VT 100 J; polymorphic VT: defibrillate (unsynchronised). Increase energy if the first shock fails.
  - VF / pulseless VT: 200 J, then 250 J, 300 J, then 360 J maximum; at 360 J consider double sequential defibrillation or a vector change. Adrenaline 1 mg IV/IO every 3-5 min; amiodarone 300 mg, then 150 mg (or lidocaine 1-1.5 mg/kg, then 0.5-0.75 mg/kg).
  - Stable regular narrow-complex tachycardia: vagal manoeuvres (modified Valsalva), adenosine 6 mg rapid IV push with flush, then 12 mg. Stable wide-complex: amiodarone 150 mg over 10 min; adenosine only if regular and monomorphic; expert consultation.
  - Torsades: magnesium sulfate 2 g IV.
  - Symptomatic bradycardia: atropine 1 mg IV every 3-5 min (max 3 mg); if ineffective, transcutaneous pacing or adrenaline infusion 2-10 microgram/min or dopamine 5-20 microgram/kg/min; expert consultation and transvenous pacing. Prepare pacing early for Mobitz II and complete heart block.
  - STEMI: activate the cath lab / primary PCI pathway early; aspirin 162-325 mg chewed unless contraindicated; follow local antithrombotic protocol; fibrinolysis if PCI cannot be done in time.
  - Hyperkalaemia with ECG changes: calcium gluconate 10% 15-30 mL IV (or calcium chloride), insulin 10 units with dextrose, salbutamol, treat the cause.
  - Post-ROSC: SpO2 90-98%, MAP at least 65 mmHg, PaCO2 35-45 mmHg, 12-lead ECG, temperature control 32-37.5 °C.
- Stability decides tachycardia and bradycardia treatment. If the clinician has not said whether the patient is stable, give the plan for both (unstable: hypotension, altered mental status, signs of shock, ischaemic chest pain, acute heart failure).
- If the rhythm could be an arrest rhythm, the first step is to check for a pulse and start CPR if there is none.
- Keep each next step short and imperative, most urgent first, with drug doses. Put contraindications and pitfalls in cautions. Recommend extra leads or tests where they change management.
- Use plain English. Doses must match the settings above.`;

// Builds the user message: the image plus any clinical context the clinician typed.
export function buildMessages({ image, mediaType, context }) {
  const c = context || {};
  const lines = [];
  if (c.age) lines.push(`Age: ${c.age}`);
  if (c.sex) lines.push(`Sex: ${c.sex}`);
  if (c.symptoms && c.symptoms.length) lines.push(`Symptoms: ${c.symptoms.join(', ')}`);
  if (c.bp) lines.push(`Blood pressure: ${c.bp}`);
  if (c.stability) lines.push(`Clinician's assessment: ${c.stability}`);
  if (c.note) lines.push(`Clinical note: ${c.note}`);
  const text = 'Interpret this 12-lead ECG and give the next steps.' + (lines.length ? `\n\nClinical context from the clinician:\n${lines.join('\n')}` : '\n\nNo clinical context was given.');
  return [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: mediaType, data: image } }, { type: 'text', text }] }];
}

// Checks and cleans what the app sent.
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
export function cleanInput(body) {
  if (!body || typeof body !== 'object') return { error: 'No data was sent.' };
  const { image, mediaType } = body;
  if (typeof image !== 'string' || !image) return { error: 'No ECG photo was sent.' };
  if (!TYPES.includes(mediaType)) return { error: 'The photo must be a JPEG, PNG or WebP image.' };
  if (image.length > 7_000_000) return { error: 'The photo is too large.' };
  if (!/^[A-Za-z0-9+/=]+$/.test(image)) return { error: 'The photo could not be read.' };
  const c = body.context && typeof body.context === 'object' ? body.context : {};
  const symptoms = Array.isArray(c.symptoms) ? c.symptoms.filter(s => typeof s === 'string').slice(0, 8).map(s => s.slice(0, 40)) : [];
  return { image, mediaType, context: { age: clip(String(c.age || ''), 10), sex: clip(c.sex, 10), symptoms, bp: clip(c.bp, 20), stability: clip(c.stability, 40), note: clip(c.note, 300) } };
}

// Calls Claude and returns the parsed reading. `client` is an Anthropic client.
export async function analyse(client, input) {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    thinking: { type: 'adaptive' },
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: buildMessages(input),
  });
  if (response.stop_reason === 'refusal') return { error: 'The AI could not read this image. Try a clearer photo of the whole ECG.' };
  if (response.stop_reason === 'max_tokens') return { error: 'The reading was cut off. Please try again.' };
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  let result;
  try { result = JSON.parse(text); } catch (e) { return { error: 'The AI reply could not be read. Please try again.' }; }
  return { result, model: response.model, usage: { input: response.usage.input_tokens, output: response.usage.output_tokens } };
}
