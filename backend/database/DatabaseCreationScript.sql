create schema if not exists ops;
set search_path to ops;
CREATE EXTENSION IF NOT EXISTS citext;


CREATE TYPE post_type AS ENUM ('idea', 'challenge');
CREATE TYPE challenge_status AS ENUM ('not_started', 'in_progress', 'complete');
CREATE TYPE project_stage AS ENUM ('brainstorming', 'development', 'done');
CREATE TYPE reaction_type AS ENUM ('upvote', 'downvote');
CREATE TYPE notification_type AS ENUM (
    'reaction', -- someone up-voted your post / solution
    'comment', -- someone replied
    'solution', -- solution submitted to your challenge
    'invite', -- invited to join a team / project
    'project_task_update', -- task done status updated (for proj management)
    'project_idea_creation'
    );
create type procon_type AS ENUM ('pro', 'con');
CREATE TYPE language AS ENUM ('English', 'French');


CREATE TABLE users
(
    id            SERIAL PRIMARY KEY,
    email         CITEXT UNIQUE NOT NULL,
    password_hash TEXT          NOT NULL,
    first_name     TEXT null,
    last_name      TEXT null,
    anon_alias    TEXT          NOT NULL DEFAULT 'Anonymous',
    avatar_url    TEXT,
    created_at    TIMESTAMPTZ            DEFAULT now(),
    admin_level   INT DEFAULT 0, -- 0 = normal user, 1 = moderator, 2 = admin
    language      language DEFAULT 'English',
    region        TEXT
);

CREATE TABLE user_profile_images
(
    user_id              INT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    cloudinary_public_id TEXT NOT NULL
);

CREATE TABLE verification_codes
(
    email   CITEXT PRIMARY KEY,
    code    VARCHAR(8)  NOT NULL,
    expires TIMESTAMPTZ NOT NULL
);


CREATE TABLE user_follows
(
    follower_id INT REFERENCES users (id) ON DELETE CASCADE,
    followee_id INT REFERENCES users (id) ON DELETE CASCADE,
    PRIMARY KEY (follower_id, followee_id),
    CHECK (follower_id <> followee_id)
);

CREATE TABLE post_follows
(
    user_id INT REFERENCES users (id) ON DELETE CASCADE,
    post_id INT REFERENCES posts (id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, post_id)
);

CREATE TABLE comment_follows
(
    user_id    INT REFERENCES users (id) ON DELETE CASCADE,
    comment_id INT REFERENCES comments (id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, comment_id)
);

CREATE TABLE human_attributes
(
    id          SERIAL PRIMARY KEY,
    name        TEXT UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE user_attributes
(
    user_id     INT REFERENCES users (id) ON DELETE CASCADE,
    category_id INT REFERENCES human_attributes (id) ON DELETE CASCADE,
    is_weakness BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (user_id, category_id)
);

CREATE TABLE human_interests
(
    id   SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE user_interests
(
    user_id     INT REFERENCES users (id) ON DELETE CASCADE,
    interest_id INT REFERENCES human_interests (id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, interest_id)
);

CREATE TABLE posts
(
    id           SERIAL PRIMARY KEY,
    author_id    INT REFERENCES users (id) ON DELETE CASCADE,
    type         post_type NOT NULL,
    is_anonymous BOOLEAN  NOT NULL   DEFAULT FALSE,
    title        TEXT      NOT NULL,
    body_md      TEXT      NOT NULL,
    created_at   TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at   TIMESTAMPTZ DEFAULT now(),
    score        INT DEFAULT 0 not null, -- upvotes/downvotes
    views        INT DEFAULT 0 not null -- number of views
);


CREATE TABLE post_category_options
(
    id   SERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL
);

CREATE TABLE post_categories
(
    post_id     INT REFERENCES posts (id) ON DELETE CASCADE,
    category_id INT REFERENCES post_category_options (id) ON DELETE CASCADE,
    project_id  INT REFERENCES projects (id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, category_id)
);


CREATE TABLE challenges
(
    post_id              INT PRIMARY KEY REFERENCES posts (id) ON DELETE CASCADE,
    status               challenge_status DEFAULT 'not_started' NOT NULL ,
    accepted_solution_id INT UNIQUE, -- filled when owner accepts
    featured            BOOLEAN DEFAULT FALSE
    -- (i added a fkey after solutions to allow cross-ref)
);

CREATE TABLE solutions
(
    id           SERIAL PRIMARY KEY,
    challenge_id INT REFERENCES challenges (post_id) ON DELETE CASCADE,
    author_id    INT REFERENCES users (id) ON DELETE CASCADE,
    body_md      TEXT NOT NULL,
    created_at   TIMESTAMPTZ DEFAULT now(),
    edited_at    TIMESTAMPTZ,
    is_anonymous BOOLEAN DEFAULT FALSE
);

CREATE TABLE solutions_pros_cons
(
    id          SERIAL PRIMARY KEY,
    solution_id INT REFERENCES solutions (id) ON DELETE CASCADE,
    author_id   INT REFERENCES users (id) ON DELETE CASCADE,
    title       TEXT        NOT NULL,
    body_md     TEXT        NOT NULL,
    type        procon_type NOT NULL default 'pro',
    is_anonymous BOOLEAN DEFAULT FALSE
);

-- add the cross-ref for accepted_solution_id
ALTER TABLE challenges
    ADD CONSTRAINT fk_solution
        FOREIGN KEY (accepted_solution_id) REFERENCES solutions (id);

CREATE TABLE solution_votes
(
    solution_id INT REFERENCES solutions (id) ON DELETE CASCADE,
    voter_id    INT REFERENCES users (id) ON DELETE CASCADE,
    feedback_md TEXT,
    created_at  TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (solution_id, voter_id)
);

CREATE TABLE stage_votes
(
    project_id INT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    user_id    INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    stage      project_stage NOT NULL,
    PRIMARY KEY (project_id, user_id, stage)
);

CREATE TABLE comments
(
    id               SERIAL PRIMARY KEY,
    post_id          INT REFERENCES posts (id) ON DELETE CASCADE,
    solution_id      INT REFERENCES solutions (id) ON DELETE CASCADE,
    author_id        INT REFERENCES users (id) ON DELETE CASCADE,
    parent_comment   INT REFERENCES comments (id) ON DELETE CASCADE,
    body_md          TEXT NOT NULL,
    created_at       TIMESTAMPTZ DEFAULT now(),
    edited_at        TIMESTAMPTZ,
    is_anonymous     BOOLEAN DEFAULT FALSE,
    previous_body_md TEXT, -- for edit history, append to this when editing
    locked           BOOLEAN DEFAULT FALSE,
    score            INT DEFAULT 0 NOT NULL -- upvotes/downvotes
);


CREATE TABLE teams
(
    id          SERIAL PRIMARY KEY,
    name        TEXT NOT NULL,
    description TEXT,
    revealed    BOOLEAN     DEFAULT FALSE,
    created_by  INT REFERENCES users (id),
    created_at  TIMESTAMPTZ DEFAULT now(),
    project_id  INT
);

CREATE TABLE projects
(
    id          SERIAL PRIMARY KEY,
    team_id     INT        REFERENCES teams (id) ON DELETE SET NULL,
    solution_id INT UNIQUE REFERENCES solutions (id) ON DELETE SET NULL,
    name        TEXT       NOT NULL,
    description TEXT,
    stage       project_stage DEFAULT 'brainstorming',
    created_at  TIMESTAMPTZ   DEFAULT now(),
    updated_at  TIMESTAMPTZ   DEFAULT now(),
    finished_at TIMESTAMPTZ   NULL
);

-- add project_id foreign key to teams after projects table is created
ALTER TABLE teams
    ADD CONSTRAINT fk_teams_project
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE SET NULL;

CREATE TABLE team_members
(
    team_id   INT REFERENCES teams (id) ON DELETE CASCADE,
    user_id   INT REFERENCES users (id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (team_id, user_id)
);

-- add to comments project_id
ALTER TABLE comments
    ADD COLUMN project_id INT REFERENCES projects (id) ON DELETE CASCADE;

-- add check to comments
ALTER TABLE comments
    ADD CONSTRAINT chk_comments_project_xor
        CHECK (
            (post_id IS NOT NULL)::int + (solution_id IS NOT NULL)::int + (project_id IS NOT NULL)::int = 1
        );

CREATE TABLE project_tasks
(
    id          SERIAL PRIMARY KEY,
    project_id  INT  NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    creator_id  INT  REFERENCES users (id) ON DELETE SET NULL,
    title       TEXT NOT NULL,
    description TEXT,
    is_done     BOOLEAN     DEFAULT FALSE,
    order_index INT         DEFAULT 0,
    due_date    DATE,
    created_at  TIMESTAMPTZ DEFAULT now(),
    updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE project_ideas
(
    id         SERIAL PRIMARY KEY,
    owned_by   INT REFERENCES users (id) ON DELETE CASCADE,
    project_id INT REFERENCES projects (id) ON DELETE CASCADE,
    body       TEXT NOT NULL,
    upvotes    INT DEFAULT 0
);


CREATE TABLE reactions
(
    id         SERIAL PRIMARY KEY,
    post_id    INT REFERENCES posts (id) ON DELETE CASCADE,
    user_id    INT REFERENCES users (id) ON DELETE CASCADE,
    kind       reaction_type NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (post_id, user_id, kind)
);

CREATE TABLE comment_reactions
(
    id         SERIAL PRIMARY KEY,
    comment_id INT REFERENCES comments (id) ON DELETE CASCADE,
    user_id    INT REFERENCES users (id) ON DELETE CASCADE,
    kind       reaction_type NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (comment_id, user_id, kind)
);

CREATE TABLE notifications
(
    id              SERIAL PRIMARY KEY,
    recipient_id    INT REFERENCES users (id) ON DELETE CASCADE,
    actor_id        INT REFERENCES users (id) ON DELETE CASCADE,
    post_id         INT REFERENCES posts (id) ON DELETE CASCADE,
    comment_id      INT REFERENCES comments (id) ON DELETE CASCADE,
    solution_id     INT REFERENCES solutions (id) ON DELETE CASCADE,
    task_id         INT REFERENCES project_tasks (id) ON DELETE CASCADE,
    project_idea_id INT REFERENCES project_ideas (id) ON DELETE CASCADE,
    type            notification_type NOT NULL,
    message         TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now(),
    is_read         BOOLEAN     DEFAULT FALSE
);

CREATE TABLE post_drafts
(
    id         SERIAL PRIMARY KEY,
    author_id  INT REFERENCES users (id) ON DELETE CASCADE,
    type       post_type NOT NULL,
    title      TEXT NOT NULL,
    body_md    TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE settings
(
    key   VARCHAR(255) PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE reports
(
    id         SERIAL PRIMARY KEY,
    reporter_id INT REFERENCES users (id) ON DELETE CASCADE,
    post_id    INT REFERENCES posts (id) ON DELETE CASCADE,
    comment_id INT REFERENCES comments (id) ON DELETE CASCADE,
    reason     TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE post_views
(
    user_id INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    post_id INT NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
    seen_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (user_id, post_id)
);

-- Create indexes
CREATE INDEX idx_posts_type_created ON posts (type, created_at DESC);
CREATE INDEX idx_posts_author_created ON posts (author_id, created_at DESC);
CREATE INDEX idx_solutions_challenge_time ON solutions (challenge_id, created_at DESC);
CREATE INDEX idx_comments_context_time ON comments (post_id, solution_id, created_at DESC);
CREATE INDEX idx_tasks_project_order ON project_tasks (project_id, order_index);
CREATE INDEX idx_tasks_project_status ON project_tasks (project_id);
CREATE INDEX idx_reports_reporter ON reports (reporter_id);
CREATE INDEX idx_reports_content ON reports (post_id, comment_id);

CREATE TABLE project_interests
(
    project_id  INT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    interest_id INT NOT NULL REFERENCES human_interests (id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, interest_id)
);

CREATE TABLE project_required_attributes
(
    project_id   INT NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    attribute_id INT NOT NULL REFERENCES human_attributes (id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, attribute_id)
);