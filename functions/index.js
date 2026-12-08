// Firebase Cloud Function: AI 12-lead ECG reading for the adult app.
// The Anthropic API key is kept in Google Secret Manager (ANTHROPIC_API_KEY), never in the app.
// Only signed-in, approved users can call it, only while an admin has switched the feature on,
// and each person has a daily limit. The photo is analysed and then discarded: nothing is stored.
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import Anthropic from '@anthropic-ai/sdk';
import { analyse, cleanInput } from './ecg.js';

initializeApp();
const KEY = defineSecret('ANTHROPIC_API_KEY');
const DAILY_LIMIT = 40;
const ORIGINS = ['https://lareenalkhatib-jpg.github.io', /^http:\/\/localhost(:\d+)?$/];

export const ecgRead = onRequest(
  { region: 'europe-west1', secrets: [KEY], timeoutSeconds: 180, memory: '512MiB', maxInstances: 5, cors: ORIGINS },
  async (req, res) => {
    const fail = (code, msg) => res.status(code).json({ error: msg });
    if (req.method !== 'POST') return fail(405, 'Use POST.');

    // 1. Who is asking?
    const m = /^Bearer (.+)$/.exec(req.get('Authorization') || '');
    if (!m) return fail(401, 'Please sign in again.');
    let uid;
    try { uid = (await getAuth().verifyIdToken(m[1])).uid; } catch (e) { return fail(401, 'Please sign in again.'); }
    const db = getFirestore();
    const [user, adminDoc, features] = await Promise.all([db.doc(`users/${uid}`).get(), db.doc(`admins/${uid}`).get(), db.doc('settings/features').get()]);
    const isAdmin = adminDoc.exists;
    if (!isAdmin && !(user.exists && user.data().status === 'approved')) return fail(403, 'Your account is not approved for this app.');
    if (!isAdmin && !(features.exists && features.data().ecgAI === true)) return fail(403, 'AI ECG reading is switched off.');

    // 2. Check the photo.
    const input = cleanInput(req.body);
    if (input.error) return fail(400, input.error);

    // 3. Daily limit per person.
    const day = new Date().toISOString().slice(0, 10);
    const ref = db.doc(`ecgUsage/${uid}`);
    const allowed = await db.runTransaction(async t => {
      const s = await t.get(ref); const d = s.exists ? s.data() : {};
      const n = d.day === day ? d.count || 0 : 0;
      if (n >= DAILY_LIMIT) return false;
      t.set(ref, { day, count: n + 1, total: (d.total || 0) + 1, last: FieldValue.serverTimestamp() });
      return true;
    });
    if (!allowed) return fail(429, `Daily limit reached (${DAILY_LIMIT} ECGs per person). Try again tomorrow.`);

    // 4. Ask Claude.
    try {
      const out = await analyse(new Anthropic({ apiKey: KEY.value() }), input);
      if (out.error) return fail(422, out.error);
      console.log('ecgRead ok', { uid, model: out.model, usage: out.usage });
      return res.json({ result: out.result });
    } catch (e) {
      console.error('ecgRead failed', e && e.status, e && e.message);
      if (e instanceof Anthropic.AuthenticationError) return fail(503, 'The AI service key is not valid. Ask the app administrator.');
      if (e instanceof Anthropic.RateLimitError) return fail(503, 'The AI service is busy. Try again in a minute.');
      return fail(502, 'The AI service could not be reached. Try again.');
    }
  }
);
