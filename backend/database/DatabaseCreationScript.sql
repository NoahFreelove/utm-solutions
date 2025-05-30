CREATE EXTENSION IF NOT EXISTS citext;


CREATE TYPE post_type        AS ENUM ('idea', 'challenge');
CREATE TYPE challenge_status AS ENUM ('not_started', 'in_progress', 'complete');
CREATE TYPE project_stage    AS ENUM ('brainstorming', 'development', 'feedback', 'done');
CREATE TYPE task_status      AS ENUM ('todo', 'in_progress', 'done', 'blocked');
CREATE TYPE task_priority    AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE reaction_type    AS ENUM ('upvote');
CREATE TYPE member_role      AS ENUM ('owner', 'member');
CREATE TYPE notification_type AS ENUM (
    'reaction',        -- someone up-voted your post / solution
    'comment',         -- someone replied
    'solution',        -- solution submitted to your challenge
    'invite',          -- invited to join a team / project
    'task_update',     -- task status or detail updated
    'task_comment'     -- new comment on a task
);


CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    email         CITEXT    UNIQUE NOT NULL,
    password_hash TEXT      NOT NULL,
    full_name     TEXT,
    username      TEXT UNIQUE,
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE verification_codes (
    email   CITEXT    PRIMARY KEY,
    code    VARCHAR(8) NOT NULL,
    expires TIMESTAMPTZ NOT NULL
);


CREATE TABLE user_follows (
    follower_id INT REFERENCES users(id) ON DELETE CASCADE,
    followee_id INT REFERENCES users(id) ON DELETE CASCADE,
    followed_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (follower_id, followee_id),
    CHECK (follower_id <> followee_id)
);


CREATE TABLE brain_types (
    id   SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE user_brain_types (
    user_id      INT REFERENCES users(id) ON DELETE CASCADE,
    brain_type_id INT REFERENCES brain_types(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, brain_type_id)
);

CREATE TABLE posts (
    id            SERIAL PRIMARY KEY,
    author_id     INT REFERENCES users(id) ON DELETE CASCADE,
    type          post_type NOT NULL,
    is_anonymous  BOOLEAN DEFAULT FALSE,
    title         TEXT NOT NULL,
    body_md       TEXT NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT now(),
    updated_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE categories (
    id   SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE post_categories (
    post_id     INT REFERENCES posts(id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, category_id)
);


CREATE TABLE challenges (
    post_id       INT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
    status        challenge_status DEFAULT 'not_started',
    deadline      DATE,
    max_team_size INT CHECK (max_team_size > 0),
    accepted_solution_id INT UNIQUE -- filled when owner accepts
    -- (i added a fkey after solutions to allow cross-ref)
);

-- ───────────────────────────────
-- SOLUTIONS  (answers to challenges)
-- ───────────────────────────────
CREATE TABLE solutions (
    id           SERIAL PRIMARY KEY,
    challenge_id INT REFERENCES challenges(post_id) ON DELETE CASCADE,
    author_id    INT REFERENCES users(id) ON DELETE CASCADE,
    body_md      TEXT NOT NULL,
    pros_md      TEXT,
    cons_md      TEXT,
    created_at   TIMESTAMPTZ DEFAULT now(),
    UNIQUE (challenge_id, author_id)
);

-- add the cross-ref for accepted_solution_id
ALTER TABLE challenges
    ADD CONSTRAINT fk_solution
    FOREIGN KEY (accepted_solution_id) REFERENCES solutions(id);

CREATE TABLE solution_votes (
    solution_id INT REFERENCES solutions(id) ON DELETE CASCADE,
    voter_id    INT REFERENCES users(id) ON DELETE CASCADE,
    feedback_md TEXT,
    created_at  TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (solution_id, voter_id)
);


CREATE TABLE comments (
    id             SERIAL PRIMARY KEY,
    post_id        INT REFERENCES posts(id)      ON DELETE CASCADE,
    solution_id    INT REFERENCES solutions(id)  ON DELETE CASCADE,
    author_id      INT REFERENCES users(id)      ON DELETE CASCADE,
    parent_comment INT REFERENCES comments(id)   ON DELETE CASCADE,
    body_md        TEXT NOT NULL,
    created_at     TIMESTAMPTZ DEFAULT now(),
    CHECK (
        (post_id IS NOT NULL)::int + (solution_id IS NOT NULL)::int = 1
    )
);


CREATE TABLE teams (
    id           SERIAL PRIMARY KEY,
    challenge_id INT REFERENCES challenges(post_id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    description  TEXT,
    created_by   INT REFERENCES users(id),
    created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE team_members (
    team_id   INT REFERENCES teams(id) ON DELETE CASCADE,
    user_id   INT REFERENCES users(id) ON DELETE CASCADE,
    role      member_role DEFAULT 'member',
    alias     TEXT NOT NULL,
    revealed  BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (team_id, user_id)
);


CREATE TABLE projects (
    id            SERIAL PRIMARY KEY,
    team_id       INT REFERENCES teams(id)        ON DELETE SET NULL,
    solution_id   INT UNIQUE REFERENCES solutions(id) ON DELETE SET NULL,
    name          TEXT NOT NULL,
    description   TEXT,
    repo_url      TEXT,
    stage         project_stage DEFAULT 'brainstorming',
    updated_at    TIMESTAMPTZ DEFAULT now()
);


CREATE TABLE tasks (
    id           SERIAL PRIMARY KEY,
    project_id   INT  NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    creator_id   INT  REFERENCES users(id)    ON DELETE SET NULL,
    title        TEXT NOT NULL,
    description  TEXT,
    priority     task_priority                DEFAULT 'medium',
    status       task_status                  DEFAULT 'todo',
    order_index  INT                          DEFAULT 0,
    due_date     DATE,
    created_at   TIMESTAMPTZ                  DEFAULT now(),
    updated_at   TIMESTAMPTZ                  DEFAULT now()
);

CREATE INDEX idx_tasks_project_order
ON tasks (project_id, order_index);

CREATE TABLE task_comments (
    id         SERIAL PRIMARY KEY,
    task_id    INT REFERENCES tasks(id)  ON DELETE CASCADE,
    author_id  INT REFERENCES users(id)  ON DELETE CASCADE,
    body_md    TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_task_comments_time
ON task_comments (task_id, created_at);

CREATE TABLE reactions (
    id         SERIAL PRIMARY KEY,
    post_id    INT REFERENCES posts(id) ON DELETE CASCADE,
    user_id    INT REFERENCES users(id) ON DELETE CASCADE,
    kind       reaction_type NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (post_id, user_id, kind)
);


CREATE TABLE notifications (
    id            SERIAL PRIMARY KEY,
    recipient_id  INT REFERENCES users(id) ON DELETE CASCADE,
    actor_id      INT REFERENCES users(id),
    post_id       INT REFERENCES posts(id),
    solution_id   INT REFERENCES solutions(id),
    task_id       INT REFERENCES tasks(id),
    type          notification_type NOT NULL,
    created_at    TIMESTAMPTZ DEFAULT now(),
    is_read       BOOLEAN DEFAULT FALSE
);


CREATE INDEX idx_posts_type_created        ON posts(type, created_at DESC);
CREATE INDEX idx_posts_author_created      ON posts(author_id, created_at DESC);
CREATE INDEX idx_solutions_challenge_time  ON solutions(challenge_id, created_at DESC);
CREATE INDEX idx_comments_context_time     ON comments(post_id, solution_id, created_at DESC);
CREATE INDEX idx_tasks_project_status      ON tasks(project_id, status);
