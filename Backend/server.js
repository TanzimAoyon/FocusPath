require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('SUPABASE_URL and SUPABASE_KEY must be configured');
}

function createAuthClient() {
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
}

function createUserClient(accessToken) {
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } }
  });
}

async function requireAuthenticatedUser(req, res, next) {
  const authorization = req.get('authorization') || '';
  const accessToken = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!accessToken) return res.status(401).json({ error: 'Sign in is required.' });

  try {
    const userClient = createUserClient(accessToken);
    const { data, error } = await userClient.auth.getUser(accessToken);
    if (error || !data.user) return res.status(401).json({ error: 'Your session is invalid or expired. Sign in again.' });
    req.user = data.user;
    req.userClient = userClient;
    req.accessToken = accessToken;
    next();
  } catch (err) {
    console.error('User session validation failed:', err.message);
    res.status(503).json({ error: 'Could not verify your session with Supabase.' });
  }
}

function throwSupabaseError(error) {
  if (error) throw error;
}

function sendAuthError(res, error) {
  const unavailable = error?.message === 'fetch failed' ||
    ['ENOTFOUND', 'ECONNREFUSED', 'ETIMEDOUT'].includes(error?.cause?.code);
  if (unavailable) {
    console.error('Supabase authentication service is unreachable:', error?.cause?.code || error.message);
    return res.status(503).json({
      error: 'Authentication service is unreachable. Verify SUPABASE_URL and the backend network connection.'
    });
  }
  return res.status(400).json({ error: error?.message || 'Authentication failed.' });
}

// ==========================================================
// ACCOUNT AUTH
// ==========================================================
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, email, and a 6-character password are required.' });
    }
    const { data, error } = await createAuthClient().auth.signUp({
      email,
      password,
      options: { data: { name } }
    });
    throwSupabaseError(error);
    res.json({ user: data.user, session: data.session });
  } catch (err) {
    sendAuthError(res, err);
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const { data, error } = await createAuthClient().auth.signInWithPassword({ email, password });
    throwSupabaseError(error);
    res.json({ user: data.user, session: data.session });
  } catch (err) {
    sendAuthError(res, err);
  }
});

app.post('/api/auth/refresh', async (req, res) => {
  try {
    const refreshToken = req.body?.refreshToken;
    if (!refreshToken) return res.status(400).json({ error: 'A refresh token is required.' });
    const { data, error } = await createAuthClient().auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session) return res.status(401).json({ error: error?.message || 'Your session could not be refreshed.' });
    res.json({ session: data.session, user: data.user });
  } catch (err) {
    sendAuthError(res, err);
  }
});

app.post('/api/auth/logout', requireAuthenticatedUser, async (req, res) => {
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/logout`, {
      method: 'POST',
      headers: { apikey: supabaseKey, Authorization: `Bearer ${req.accessToken}` }
    });
    if (!response.ok) {
      const details = await response.text();
      console.error('Supabase logout failed:', details);
      return res.status(502).json({ error: 'Supabase could not end this session.' });
    }
    res.json({ status: 'logged out' });
  } catch (err) {
    sendAuthError(res, err);
  }
});

// ==========================================================
// GOOGLE GEMINI ROADMAP GENERATION
// ==========================================================
app.post('/api/ai/roadmap', async (req, res) => {
  try {
    if (!geminiApiKey) {
      return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the backend.' });
    }
    const { title, why } = req.body;
    if (!title) return res.status(400).json({ error: 'Goal title is required.' });

    const prompt = `Create a practical FocusPath 7-step roadmap for this exact goal.
Return ONLY valid JSON with exactly this shape:
{"shortMilestones":[{"title":"","description":"","practiceCount":0},{"title":"","description":"","practiceCount":0},{"title":"","description":"","practiceCount":0}],
"midMilestone":{"title":"","description":"","target":""},
"longMilestone":{"title":"","description":"","target":""},
"tasks":["","",""],
"quote":""}
Goal title: ${title}
Goal reason: ${why || 'Not provided'}
Every milestone, task, practice instruction, and quote must be directly specific to this goal and skill. Do not give generic advice such as avoid distractions, improve habits, or stay motivated. Each short milestone must describe a concrete short practice outcome.`;

    let response;
    let details = '';
    for (let attempt = 1; attempt <= 3; attempt++) {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
          })
        }
      );
      if (response.ok) break;
      details = await response.text();
      if (response.status !== 503 && response.status !== 429) break;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 1500));
    }
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Gemini roadmap generation failed.', details });
    }
    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    let roadmap;
    try { roadmap = JSON.parse(text); }
    catch { return res.status(502).json({ error: 'Gemini returned invalid JSON.' }); }
    res.json(roadmap);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ai/milestone-actions', async (req, res) => {
  try {
    if (!geminiApiKey) {
      return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the backend.' });
    }
    const {
      goalTitle,
      goalWhy,
      milestoneType,
      milestoneTitle,
      milestoneDescription,
      progress
    } = req.body || {};
    const milestoneTypes = ['short', 'mid', 'long'];
    const milestoneProgress = Number(progress);
    if (!goalTitle || !milestoneTitle || !milestoneDescription ||
        !milestoneTypes.includes(milestoneType) ||
        !Number.isFinite(milestoneProgress) ||
        milestoneProgress < 0 || milestoneProgress > 100) {
      return res.status(400).json({ error: 'A goal, milestone, valid stage, and progress from 0 to 100 are required.' });
    }

    const prompt = `Create exactly two task suggestions and two practice-session suggestions for the selected milestone.
Return ONLY valid JSON with this shape:
{"tasks":[{"title":"","details":"","priority":"high|medium|low","duration":25},{"title":"","details":"","priority":"high|medium|low","duration":25}],
"practices":[{"title":"","plan":"","priority":"high|medium|low","duration":25},{"title":"","plan":"","priority":"high|medium|low","duration":25}]}
Overall goal: ${goalTitle}
Why this goal matters: ${goalWhy || 'Not provided'}
Selected milestone stage: ${milestoneType}
Milestone title: ${milestoneTitle}
Milestone outcome: ${milestoneDescription}
Progress already earned in this milestone: ${milestoneProgress}%
Make every suggestion directly relevant to the goal and selected milestone. Respect the user's current progress: provide an achievable next action, not work that assumes later skills are already learned. Make the two tasks and two practice sessions distinct and specific. Task details and practice plans must describe concrete actions. Use durations from 10, 15, 25, or 40 minutes. Do not include generic focus or motivation advice.`;
    const prioritySchema = { type: 'STRING', enum: ['high', 'medium', 'low'] };
    const durationSchema = { type: 'INTEGER' };
    const responseSchema = {
      type: 'OBJECT',
      properties: {
        tasks: {
          type: 'ARRAY',
          minItems: '2',
          maxItems: '2',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING' },
              details: { type: 'STRING' },
              priority: prioritySchema,
              duration: durationSchema
            },
            required: ['title', 'details', 'priority', 'duration'],
            propertyOrdering: ['title', 'details', 'priority', 'duration']
          }
        },
        practices: {
          type: 'ARRAY',
          minItems: '2',
          maxItems: '2',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING' },
              plan: { type: 'STRING' },
              priority: prioritySchema,
              duration: durationSchema
            },
            required: ['title', 'plan', 'priority', 'duration'],
            propertyOrdering: ['title', 'plan', 'priority', 'duration']
          }
        }
      },
      required: ['tasks', 'practices'],
      propertyOrdering: ['tasks', 'practices']
    };

    let response;
    let details = '';
    for (let attempt = 1; attempt <= 3; attempt++) {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2048,
              responseMimeType: 'application/json',
              responseSchema
            }
          })
        }
      );
      if (response.ok) break;
      details = await response.text();
      if (response.status !== 503 && response.status !== 429) break;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, attempt * 1500));
    }
    if (!response.ok) {
      let upstreamDetails = details;
      try {
        const upstreamError = JSON.parse(details);
        upstreamDetails = upstreamError.error?.message || upstreamError.message || details;
      } catch {}
      upstreamDetails = String(upstreamDetails || `Gemini returned HTTP ${response.status}.`)
        .replace(/\bAIza[0-9A-Za-z_-]{30,}\b/g, '[redacted]')
        .slice(0, 500);
      console.error(`Gemini milestone suggestions failed (${response.status}): ${upstreamDetails}`);
      return res.status(response.status).json({
        error: 'Gemini milestone suggestions failed.',
        details: upstreamDetails
      });
    }
    const result = await response.json();
    const text = result.candidates?.[0]?.content?.parts
      ?.map(part => typeof part.text === 'string' ? part.text : '')
      .join('')
      .trim();
    if (!text) {
      return res.status(502).json({ error: 'Gemini returned empty milestone suggestions.' });
    }
    let suggestions;
    try { suggestions = JSON.parse(text); }
    catch { return res.status(502).json({ error: 'Gemini returned invalid milestone suggestions.' }); }
    const normalizeItems = (items, descriptionField) => {
      if (!Array.isArray(items) || items.length !== 2) return null;
      const allowedDurations = [10, 15, 25, 40];
      const normalizeDuration = value => {
        const numericValue = Number(value);
        const clampedValue = Number.isFinite(numericValue)
          ? Math.min(40, Math.max(10, numericValue))
          : 25;
        return allowedDurations.reduce((nearest, candidate) =>
          Math.abs(candidate - clampedValue) < Math.abs(nearest - clampedValue)
            ? candidate
            : nearest
        , allowedDurations[0]);
      };
      const normalized = items.map(item => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
        const title = typeof item.title === 'string' ? item.title.trim() : '';
        const description = typeof item[descriptionField] === 'string' ? item[descriptionField].trim() : '';
        const priority = item.priority;
        const duration = normalizeDuration(item.duration);
        if (!title || !description || !['high', 'medium', 'low'].includes(priority)) return null;
        return { title, [descriptionField]: description, priority, duration };
      });
      return normalized.every(Boolean) ? normalized : null;
    };
    const tasks = normalizeItems(suggestions?.tasks, 'details');
    const practices = normalizeItems(suggestions?.practices, 'plan');
    if (!tasks || !practices) {
      return res.status(502).json({ error: 'Gemini returned incomplete milestone suggestions.' });
    }
    res.json({ tasks, practices });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function mapTodo(todo, userId) {
  return {
    user_id: userId,
    id: todo.id,
    goal_id: todo.goalId || null,
    milestone_type: ['short', 'mid', 'long'].includes(todo.milestoneType) ? todo.milestoneType : null,
    milestone_title: todo.milestoneTitle || null,
    title: todo.title || '',
    priority: ['high', 'medium', 'low'].includes(todo.priority) ? todo.priority : 'medium',
    scheduled_date: todo.date || null,
    scheduled_time: todo.time || null,
    duration_minutes: Number(todo.duration) || 25,
    notes: todo.notes || '',
    done: !!todo.done,
    reminder_enabled: !!todo.reminder,
    reminded: !!todo.reminded,
    completed_at: todo.completedAt || null
  };
}

// ==========================================================
// REST API ENDPOINTS — APP STATE SYNC
// ==========================================================

app.get('/api/state', requireAuthenticatedUser, async (req, res) => {
  try {
    const { data, error } = await req.userClient
      .from('app_state')
      .select('data')
      .eq('user_id', req.user.id)
      .maybeSingle();
    throwSupabaseError(error);
    res.json(data ? data.data : null);
  } catch (err) {
    console.error('Loading user app state failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/state', requireAuthenticatedUser, async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'App state must be a JSON object.' });
    }
    const { error } = await req.userClient.rpc('save_app_state', { p_data: req.body });
    throwSupabaseError(error);
    res.json({ status: 'saved', xp: req.body.xp, streak: req.body.streak });
  } catch (err) {
    console.error('Saving user app state failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/state', requireAuthenticatedUser, async (req, res) => {
  try {
    const { error } = await req.userClient.rpc('delete_app_state');
    throwSupabaseError(error);
    res.json({ status: 'reset' });
  } catch (err) {
    console.error('Deleting user app state failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ==========================================================
// DEDICATED CRUD REST ENDPOINTS FOR TODOS
// ==========================================================

// READ (GET)
app.get('/api/todos', requireAuthenticatedUser, async (req, res) => {
  try {
    const { data, error } = await req.userClient
      .from('todos')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    throwSupabaseError(error);
    res.json(data || []);
  } catch (err) {
    console.error('Loading user tasks failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// CREATE (POST)
app.post('/api/todos', requireAuthenticatedUser, async (req, res) => {
  try {
    if (!req.body?.id || !req.body?.title) return res.status(400).json({ error: 'Task ID and title are required.' });
    const row = mapTodo(req.body, req.user.id);
    const { error } = await req.userClient.from('todos').upsert(row, { onConflict: 'user_id,id' });
    throwSupabaseError(error);
    res.status(201).json({ status: 'created', id: row.id });
  } catch (err) {
    console.error('Creating user task failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// UPDATE (PUT)
app.put('/api/todos/:id', requireAuthenticatedUser, async (req, res) => {
  try {
    if (!req.body?.title) return res.status(400).json({ error: 'Task title is required.' });
    const row = mapTodo({ ...req.body, id: req.params.id }, req.user.id);
    const { error } = await req.userClient
      .from('todos')
      .upsert(row, { onConflict: 'user_id,id' });
    throwSupabaseError(error);
    res.json({ status: 'updated', id: req.params.id });
  } catch (err) {
    console.error('Updating user task failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE
app.delete('/api/todos/:id', requireAuthenticatedUser, async (req, res) => {
  try {
    const { error } = await req.userClient
      .from('todos')
      .delete()
      .eq('user_id', req.user.id)
      .eq('id', req.params.id);
    throwSupabaseError(error);
    res.json({ status: 'deleted', id: req.params.id });
  } catch (err) {
    console.error('Deleting user task failed:', err.message);
    res.status(500).json({ error: err.message });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Focus Path Supabase REST API running on port ${PORT}`);
  });
}
module.exports = app;
