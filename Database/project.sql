-- FocusPath Supabase schema. Run in the Supabase SQL editor as a database owner.
-- The old singleton tables are retained under *_legacy names; their rows have
-- no trustworthy account owner, so this migration does not assign or delete them.

DO $$
BEGIN
    IF to_regclass('public.app_state') IS NOT NULL
       AND EXISTS (
           SELECT 1 FROM information_schema.columns
           WHERE table_schema = 'public' AND table_name = 'app_state' AND column_name = 'id'
       )
       AND NOT EXISTS (
           SELECT 1 FROM information_schema.columns
           WHERE table_schema = 'public' AND table_name = 'app_state' AND column_name = 'user_id'
       ) THEN
        IF to_regclass('public.app_state_legacy') IS NOT NULL THEN
            RAISE EXCEPTION 'Both legacy and current app_state tables exist; resolve app_state_legacy before rerunning.';
        END IF;
        ALTER TABLE public.app_state RENAME TO app_state_legacy;
        ALTER TABLE public.app_state_legacy ENABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "Allow public app_state access" ON public.app_state_legacy;
        REVOKE ALL ON TABLE public.app_state_legacy FROM PUBLIC, anon, authenticated;
        COMMENT ON TABLE public.app_state_legacy IS 'Unassigned legacy singleton state; retained for manual, account-aware migration.';
    END IF;

    IF to_regclass('public.todos') IS NOT NULL
       AND EXISTS (
           SELECT 1 FROM information_schema.columns
           WHERE table_schema = 'public' AND table_name = 'todos' AND column_name = 't'
       )
       AND NOT EXISTS (
           SELECT 1 FROM information_schema.columns
           WHERE table_schema = 'public' AND table_name = 'todos' AND column_name = 'user_id'
       ) THEN
        IF to_regclass('public.todos_legacy') IS NOT NULL THEN
            RAISE EXCEPTION 'Both legacy and current todos tables exist; resolve todos_legacy before rerunning.';
        END IF;
        ALTER TABLE public.todos RENAME TO todos_legacy;
        ALTER TABLE public.todos_legacy ENABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "Allow public todos access" ON public.todos_legacy;
        REVOKE ALL ON TABLE public.todos_legacy FROM PUBLIC, anon, authenticated;
        COMMENT ON TABLE public.todos_legacy IS 'Unassigned legacy tasks; retained for manual, account-aware migration.';
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT '',
    username TEXT,
    bio TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT '🦊',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT profiles_username_length CHECK (username IS NULL OR char_length(username) BETWEEN 1 AND 40)
);

-- Full state remains the API contract for the current prototype. The related
-- tables below are atomically synchronized projections for querying features.
CREATE TABLE IF NOT EXISTS app_state (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    data JSONB NOT NULL DEFAULT '{}'::JSONB,
    schema_version SMALLINT NOT NULL DEFAULT 1,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT app_state_data_object CHECK (jsonb_typeof(data) = 'object')
);

CREATE TABLE IF NOT EXISTS goals (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    title TEXT NOT NULL,
    why TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'done')),
    target_date DATE,
    next_step TEXT NOT NULL DEFAULT '',
    roadmap JSONB NOT NULL DEFAULT '{}'::JSONB,
    goal_xp INTEGER NOT NULL DEFAULT 0 CHECK (goal_xp >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, id),
    CONSTRAINT goals_title_nonempty CHECK (char_length(btrim(title)) > 0)
);

CREATE TABLE IF NOT EXISTS goal_milestones (
    user_id UUID NOT NULL,
    goal_id TEXT NOT NULL,
    milestone_type TEXT NOT NULL CHECK (milestone_type IN ('short', 'mid', 'long')),
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    progress NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    ai_details JSONB NOT NULL DEFAULT '{}'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, goal_id, milestone_type),
    FOREIGN KEY (user_id, goal_id) REFERENCES goals(user_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS goal_progress_logs (
    user_id UUID NOT NULL,
    goal_id TEXT NOT NULL,
    log_index INTEGER NOT NULL CHECK (log_index >= 0),
    logged_on DATE,
    note TEXT NOT NULL DEFAULT '',
    progress_at_log NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress_at_log BETWEEN 0 AND 100),
    PRIMARY KEY (user_id, goal_id, log_index),
    FOREIGN KEY (user_id, goal_id) REFERENCES goals(user_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS roadmap_stage_progress (
    user_id UUID NOT NULL,
    goal_id TEXT NOT NULL,
    stage_number SMALLINT NOT NULL CHECK (stage_number BETWEEN 1 AND 7),
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, goal_id, stage_number),
    FOREIGN KEY (user_id, goal_id) REFERENCES goals(user_id, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS todos (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    goal_id TEXT,
    milestone_type TEXT CHECK (milestone_type IS NULL OR milestone_type IN ('short', 'mid', 'long')),
    milestone_title TEXT,
    title TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    scheduled_date DATE,
    scheduled_time TIME,
    duration_minutes INTEGER NOT NULL DEFAULT 25 CHECK (duration_minutes BETWEEN 1 AND 720),
    notes TEXT NOT NULL DEFAULT '',
    reminder_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    reminded BOOLEAN NOT NULL DEFAULT FALSE,
    done BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, id),
    CONSTRAINT todos_title_nonempty CHECK (char_length(btrim(title)) > 0)
);

CREATE INDEX IF NOT EXISTS todos_user_schedule_idx
    ON todos (user_id, scheduled_date, scheduled_time);
CREATE INDEX IF NOT EXISTS todos_user_goal_idx
    ON todos (user_id, goal_id, milestone_type);

CREATE TABLE IF NOT EXISTS practice_sessions (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    goal_id TEXT,
    milestone_type TEXT CHECK (milestone_type IS NULL OR milestone_type IN ('short', 'mid', 'long')),
    milestone_title TEXT,
    title TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
    scheduled_date DATE,
    scheduled_time TIME,
    duration_minutes INTEGER NOT NULL DEFAULT 25 CHECK (duration_minutes BETWEEN 1 AND 720),
    plan TEXT NOT NULL DEFAULT '',
    done BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, id),
    CONSTRAINT practice_sessions_title_nonempty CHECK (char_length(btrim(title)) > 0)
);

CREATE INDEX IF NOT EXISTS practice_sessions_user_schedule_idx
    ON practice_sessions (user_id, scheduled_date, scheduled_time);
CREATE INDEX IF NOT EXISTS practice_sessions_user_goal_idx
    ON practice_sessions (user_id, goal_id, milestone_type);

CREATE TABLE IF NOT EXISTS activity_events (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_index INTEGER NOT NULL CHECK (event_index >= 0),
    event_type TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    happened_on DATE,
    happened_time TEXT,
    xp INTEGER NOT NULL DEFAULT 0,
    minutes INTEGER NOT NULL DEFAULT 0 CHECK (minutes >= 0),
    goal_id TEXT,
    task_id TEXT,
    milestone_type TEXT CHECK (milestone_type IS NULL OR milestone_type IN ('short', 'mid', 'long')),
    details JSONB NOT NULL DEFAULT '{}'::JSONB,
    PRIMARY KEY (user_id, event_index)
);

CREATE INDEX IF NOT EXISTS activity_events_user_date_idx
    ON activity_events (user_id, happened_on DESC);

CREATE TABLE IF NOT EXISTS daily_plans (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_date DATE NOT NULL,
    plan JSONB NOT NULL DEFAULT '{}'::JSONB,
    habits JSONB NOT NULL DEFAULT '{}'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, plan_date)
);

CREATE TABLE IF NOT EXISTS weekly_reviews (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    week_start DATE NOT NULL,
    wins TEXT NOT NULL DEFAULT '',
    obstacles TEXT NOT NULL DEFAULT '',
    next_change TEXT NOT NULL DEFAULT '',
    return_plan TEXT NOT NULL DEFAULT '',
    saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, week_start)
);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    focus_sound TEXT NOT NULL DEFAULT 'silence',
    energy_plan JSONB NOT NULL DEFAULT '{}'::JSONB,
    focus_shield JSONB NOT NULL DEFAULT '{}'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_progress (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    xp INTEGER NOT NULL DEFAULT 0 CHECK (xp >= 0),
    streak INTEGER NOT NULL DEFAULT 0 CHECK (streak >= 0),
    last_reward_date DATE,
    active_days JSONB NOT NULL DEFAULT '[]'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS focus_tracking (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    completed_sessions INTEGER NOT NULL DEFAULT 0 CHECK (completed_sessions >= 0),
    focus_by_hour JSONB NOT NULL DEFAULT '{}'::JSONB,
    pause_count INTEGER NOT NULL DEFAULT 0 CHECK (pause_count >= 0),
    pause_by_hour JSONB NOT NULL DEFAULT '{}'::JSONB,
    break_minutes INTEGER NOT NULL DEFAULT 0 CHECK (break_minutes >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE focus_tracking ADD COLUMN IF NOT EXISTS focus_by_hour JSONB NOT NULL DEFAULT '{}'::JSONB;

CREATE TABLE IF NOT EXISTS break_records (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    break_index INTEGER NOT NULL CHECK (break_index >= 0),
    break_date DATE,
    duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
    PRIMARY KEY (user_id, break_index)
);

GRANT USAGE ON SCHEMA public TO authenticated;

DO $$
DECLARE
    table_name TEXT;
    owner_tables TEXT[] := ARRAY[
        'profiles', 'app_state', 'goals', 'goal_milestones', 'goal_progress_logs',
        'roadmap_stage_progress', 'todos', 'practice_sessions', 'activity_events',
        'daily_plans', 'weekly_reviews', 'user_preferences', 'user_progress',
        'focus_tracking', 'break_records'
    ];
BEGIN
    FOREACH table_name IN ARRAY owner_tables LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
        EXECUTE format('DROP POLICY IF EXISTS owner_access ON public.%I', table_name);
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon', table_name);
        EXECUTE format(
            'CREATE POLICY owner_access ON public.%I FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())',
            table_name
        );
        EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', table_name);
    END LOOP;
END $$;

CREATE OR REPLACE FUNCTION save_app_state(p_data JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_user_id UUID := auth.uid();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required to save app state.';
    END IF;
    IF p_data IS NULL OR jsonb_typeof(p_data) <> 'object' THEN
        RAISE EXCEPTION 'App state must be a JSON object.';
    END IF;
    IF p_data ? 'goals' AND jsonb_typeof(p_data->'goals') <> 'array' THEN
        RAISE EXCEPTION 'App state goals must be a JSON array.';
    END IF;

    INSERT INTO app_state (user_id, data, updated_at)
    VALUES (v_user_id, p_data, NOW())
    ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();

    INSERT INTO profiles (user_id, display_name, username, bio, avatar, updated_at)
    VALUES (
        v_user_id,
        coalesce(p_data->'profile'->>'name', ''),
        nullif(p_data->'profile'->>'handle', ''),
        coalesce(p_data->'profile'->>'bio', ''),
        coalesce(p_data->'profile'->>'avatar', '🦊'),
        NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        display_name = EXCLUDED.display_name,
        username = EXCLUDED.username,
        bio = EXCLUDED.bio,
        avatar = EXCLUDED.avatar,
        updated_at = NOW();

    DELETE FROM goals WHERE user_id = v_user_id;

    INSERT INTO goals (user_id, id, title, why, status, target_date, next_step, roadmap, goal_xp, created_at, updated_at)
    SELECT
        v_user_id,
        g->>'id',
        btrim(g->>'title'),
        coalesce(g->>'why', ''),
        CASE WHEN g->>'status' IN ('active', 'paused', 'done') THEN g->>'status' ELSE 'active' END,
        nullif(g->>'targetDate', '')::DATE,
        coalesce(g->>'nextStep', ''),
        coalesce(g->'roadmap', '{}'::JSONB),
        greatest(0, coalesce(nullif(g->>'goalXP', '')::INTEGER, 0)),
        coalesce(nullif(g->>'createdAt', '')::TIMESTAMPTZ, NOW()),
        NOW()
    FROM jsonb_array_elements(coalesce(p_data->'goals', '[]'::JSONB)) AS goals(g)
    WHERE nullif(g->>'id', '') IS NOT NULL AND nullif(btrim(g->>'title'), '') IS NOT NULL;

    INSERT INTO goal_milestones (user_id, goal_id, milestone_type, title, description, progress, ai_details)
    SELECT
        v_user_id,
        g->>'id',
        m.milestone_type,
        m.title,
        coalesce(m.description, ''),
        greatest(0, least(100, coalesce(nullif(m.progress_text, '')::NUMERIC, 0))),
        coalesce(m.ai_details, '{}'::JSONB)
    FROM jsonb_array_elements(coalesce(p_data->'goals', '[]'::JSONB)) AS goals(g)
    CROSS JOIN LATERAL (VALUES
        ('short', 'Short-term milestone', g->>'short', g->>'shortProgress', coalesce(g->'roadmap'->'shortMilestones', '[]'::JSONB)),
        ('mid', 'Mid-term milestone', g->>'mid', g->>'midProgress', coalesce(g->'roadmap'->'midMilestone', '{}'::JSONB)),
        ('long', 'Long-term milestone', g->>'long', g->>'longProgress', coalesce(g->'roadmap'->'longMilestone', '{}'::JSONB))
    ) AS m(milestone_type, title, description, progress_text, ai_details)
    WHERE EXISTS (SELECT 1 FROM goals stored_goal WHERE stored_goal.user_id = v_user_id AND stored_goal.id = g->>'id');

    INSERT INTO goal_progress_logs (user_id, goal_id, log_index, logged_on, note, progress_at_log)
    SELECT v_user_id, g->>'id', (log.ordinality - 1)::INTEGER,
           nullif(log.value->>'date', '')::DATE,
           coalesce(log.value->>'text', ''),
           greatest(0, least(100, coalesce(nullif(log.value->>'progress', '')::NUMERIC, 0)))
    FROM jsonb_array_elements(coalesce(p_data->'goals', '[]'::JSONB)) AS goals(g)
    CROSS JOIN LATERAL jsonb_array_elements(coalesce(g->'log', '[]'::JSONB)) WITH ORDINALITY AS log(value, ordinality)
    WHERE EXISTS (SELECT 1 FROM goals stored_goal WHERE stored_goal.user_id = v_user_id AND stored_goal.id = g->>'id');

    INSERT INTO roadmap_stage_progress (user_id, goal_id, stage_number)
    SELECT v_user_id, g->>'id', (stage.value::SMALLINT + 1)
    FROM jsonb_array_elements(coalesce(p_data->'goals', '[]'::JSONB)) AS goals(g)
    CROSS JOIN LATERAL jsonb_array_elements_text(coalesce(g->'completed', '[]'::JSONB)) AS stage(value)
    WHERE stage.value ~ '^[0-6]$'
      AND EXISTS (SELECT 1 FROM goals stored_goal WHERE stored_goal.user_id = v_user_id AND stored_goal.id = g->>'id');

    DELETE FROM todos WHERE user_id = v_user_id;
    INSERT INTO todos (
        user_id, id, goal_id, milestone_type, milestone_title, title, priority,
        scheduled_date, scheduled_time, duration_minutes, notes, reminder_enabled,
        reminded, done, completed_at, created_at
    )
    SELECT v_user_id, t->>'id', nullif(t->>'goalId', ''),
        CASE WHEN t->>'milestoneType' IN ('short', 'mid', 'long') THEN t->>'milestoneType' END,
        nullif(t->>'milestoneTitle', ''), btrim(t->>'title'),
        CASE WHEN t->>'priority' IN ('high', 'medium', 'low') THEN t->>'priority' ELSE 'medium' END,
        nullif(t->>'date', '')::DATE, nullif(t->>'time', '')::TIME,
        greatest(1, least(720, coalesce(nullif(t->>'duration', '')::INTEGER, 25))),
        coalesce(t->>'notes', ''), coalesce(nullif(t->>'reminder', '')::BOOLEAN, FALSE),
        coalesce(nullif(t->>'reminded', '')::BOOLEAN, FALSE), coalesce(nullif(t->>'done', '')::BOOLEAN, FALSE),
        nullif(t->>'completedAt', '')::DATE, coalesce(nullif(t->>'createdAt', '')::TIMESTAMPTZ, NOW())
    FROM jsonb_array_elements(coalesce(p_data->'todos', '[]'::JSONB)) AS todos(t)
    WHERE nullif(t->>'id', '') IS NOT NULL AND nullif(btrim(t->>'title'), '') IS NOT NULL;

    DELETE FROM practice_sessions WHERE user_id = v_user_id;
    INSERT INTO practice_sessions (
        user_id, id, goal_id, milestone_type, milestone_title, title, priority,
        scheduled_date, scheduled_time, duration_minutes, plan, done, completed_at, created_at
    )
    SELECT v_user_id, p->>'id', nullif(p->>'goalId', ''),
        CASE WHEN p->>'milestoneType' IN ('short', 'mid', 'long') THEN p->>'milestoneType' END,
        nullif(p->>'milestoneTitle', ''), btrim(p->>'title'),
        CASE WHEN p->>'priority' IN ('high', 'medium', 'low') THEN p->>'priority' ELSE 'medium' END,
        nullif(p->>'date', '')::DATE, nullif(p->>'time', '')::TIME,
        greatest(1, least(720, coalesce(nullif(p->>'duration', '')::INTEGER, 25))),
        coalesce(p->>'plan', ''), coalesce(nullif(p->>'done', '')::BOOLEAN, FALSE),
        nullif(p->>'completedAt', '')::DATE, coalesce(nullif(p->>'createdAt', '')::TIMESTAMPTZ, NOW())
    FROM jsonb_array_elements(coalesce(p_data->'practices', '[]'::JSONB)) AS practices(p)
    WHERE nullif(p->>'id', '') IS NOT NULL AND nullif(btrim(p->>'title'), '') IS NOT NULL;

    DELETE FROM activity_events WHERE user_id = v_user_id;
    INSERT INTO activity_events (
        user_id, event_index, event_type, title, happened_on, happened_time,
        xp, minutes, goal_id, task_id, milestone_type, details
    )
    SELECT v_user_id, (event.ordinality - 1)::INTEGER,
        coalesce(event.value->>'type', 'activity'), coalesce(event.value->>'title', ''),
        nullif(event.value->>'date', '')::DATE, event.value->>'time',
        coalesce(nullif(event.value->>'xp', '')::INTEGER, 0),
        greatest(0, coalesce(nullif(event.value->>'minutes', '')::INTEGER, 0)),
        nullif(event.value->>'goalId', ''), nullif(event.value->>'taskId', ''),
        CASE WHEN event.value->>'milestoneType' IN ('short', 'mid', 'long') THEN event.value->>'milestoneType' END,
        event.value
    FROM jsonb_array_elements(coalesce(p_data->'history', '[]'::JSONB)) WITH ORDINALITY AS event(value, ordinality);

    DELETE FROM daily_plans WHERE user_id = v_user_id;
    INSERT INTO daily_plans (user_id, plan_date, plan, habits, updated_at)
    VALUES (v_user_id, CURRENT_DATE, coalesce(p_data->'daily', '{}'::JSONB), coalesce(p_data->'habits', '{}'::JSONB), NOW());

    DELETE FROM weekly_reviews WHERE user_id = v_user_id;
    IF jsonb_typeof(p_data->'review') = 'object' THEN
        INSERT INTO weekly_reviews (user_id, week_start, wins, obstacles, next_change, return_plan, saved_at)
        VALUES (
            v_user_id,
            date_trunc('week', coalesce(nullif(p_data->'review'->>'savedAt', '')::DATE, CURRENT_DATE)::TIMESTAMP)::DATE,
            coalesce(p_data->'review'->>'wins', ''),
            coalesce(p_data->'review'->>'blocks', ''),
            coalesce(p_data->'review'->>'next', ''),
            coalesce(p_data->'review'->>'rest', ''),
            coalesce(nullif(p_data->'review'->>'savedAt', '')::DATE::TIMESTAMPTZ, NOW())
        );
    END IF;

    INSERT INTO user_preferences (user_id, focus_sound, energy_plan, focus_shield, updated_at)
    VALUES (
        v_user_id, coalesce(p_data->>'sound', 'silence'),
        coalesce(p_data->'energyPlan', '{}'::JSONB), coalesce(p_data->'shield', '{}'::JSONB), NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        focus_sound = EXCLUDED.focus_sound,
        energy_plan = EXCLUDED.energy_plan,
        focus_shield = EXCLUDED.focus_shield,
        updated_at = NOW();

    INSERT INTO user_progress (user_id, xp, streak, last_reward_date, active_days, updated_at)
    VALUES (
        v_user_id,
        greatest(0, coalesce(nullif(p_data->>'xp', '')::INTEGER, 0)),
        greatest(0, coalesce(nullif(p_data->>'streak', '')::INTEGER, 0)),
        nullif(p_data->>'lastRewardDate', '')::DATE,
        coalesce(p_data->'activeDays', '[]'::JSONB),
        NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        xp = EXCLUDED.xp, streak = EXCLUDED.streak, last_reward_date = EXCLUDED.last_reward_date,
        active_days = EXCLUDED.active_days, updated_at = NOW();

    INSERT INTO focus_tracking (user_id, completed_sessions, focus_by_hour, pause_count, pause_by_hour, break_minutes, updated_at)
    VALUES (
        v_user_id,
        greatest(0, coalesce(nullif(p_data->>'focusSessions', '')::INTEGER, 0)),
        coalesce(p_data->'focusByHour', '{}'::JSONB),
        greatest(0, coalesce(nullif(p_data->>'pauseCount', '')::INTEGER, 0)),
        coalesce(p_data->'pauseByHour', '{}'::JSONB),
        greatest(0, coalesce(nullif(p_data->>'breakMinutes', '')::INTEGER, 0)),
        NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        completed_sessions = EXCLUDED.completed_sessions, focus_by_hour = EXCLUDED.focus_by_hour,
        pause_count = EXCLUDED.pause_count,
        pause_by_hour = EXCLUDED.pause_by_hour, break_minutes = EXCLUDED.break_minutes, updated_at = NOW();

    DELETE FROM break_records WHERE user_id = v_user_id;
    INSERT INTO break_records (user_id, break_index, break_date, duration_minutes)
    SELECT v_user_id, (entry.ordinality - 1)::INTEGER,
        nullif(entry.value->>'date', '')::DATE,
        greatest(1, coalesce(nullif(entry.value->>'minutes', '')::INTEGER, 5))
    FROM jsonb_array_elements(coalesce(p_data->'breakHistory', '[]'::JSONB)) WITH ORDINALITY AS entry(value, ordinality);
END;
$$;

CREATE OR REPLACE FUNCTION delete_app_state()
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_user_id UUID := auth.uid();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication is required to delete app state.';
    END IF;
    DELETE FROM app_state WHERE user_id = v_user_id;
    DELETE FROM goals WHERE user_id = v_user_id;
    DELETE FROM todos WHERE user_id = v_user_id;
    DELETE FROM practice_sessions WHERE user_id = v_user_id;
    DELETE FROM activity_events WHERE user_id = v_user_id;
    DELETE FROM daily_plans WHERE user_id = v_user_id;
    DELETE FROM weekly_reviews WHERE user_id = v_user_id;
    DELETE FROM user_preferences WHERE user_id = v_user_id;
    DELETE FROM user_progress WHERE user_id = v_user_id;
    DELETE FROM focus_tracking WHERE user_id = v_user_id;
    DELETE FROM break_records WHERE user_id = v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION save_app_state(JSONB) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION delete_app_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION save_app_state(JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION delete_app_state() TO authenticated;
