-- Tables from docs/architecture.md section 7.5.
-- "category" is added for the filter on the Learn page.

CREATE TABLE fraud_technique (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category      text NOT NULL CHECK (category IN ('messages', 'calls', 'online', 'relationships')),
  title         text NOT NULL,
  summary       text NOT NULL,
  warning_signs text[] NOT NULL,
  prevention    text[] NOT NULL,
  language      text NOT NULL CHECK (language IN ('ru', 'kk', 'en')),
  UNIQUE (title, language)
);

CREATE TABLE safety_scenario (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code        text NOT NULL,
  title       text NOT NULL,
  description text NOT NULL,
  language    text NOT NULL CHECK (language IN ('ru', 'kk', 'en')),
  UNIQUE (code, language)
);

CREATE TABLE safety_step (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  scenario_id      integer NOT NULL REFERENCES safety_scenario (id) ON DELETE CASCADE,
  step_order       integer NOT NULL CHECK (step_order > 0),
  text             text NOT NULL,
  official_channel text, -- for example "102 (police)"; empty for most steps
  UNIQUE (scenario_id, step_order)
);

CREATE TABLE news_item (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        text NOT NULL,
  source_name  text NOT NULL,
  url          text NOT NULL UNIQUE, -- the same news cannot be added twice (FR-23)
  published_at timestamptz NOT NULL,
  language     text NOT NULL CHECK (language IN ('ru', 'kk', 'en')),
  fetched_at   timestamptz NOT NULL DEFAULT now()
);