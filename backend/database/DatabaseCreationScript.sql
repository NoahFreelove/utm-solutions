-- Enable extensions you might want
CREATE EXTENSION IF NOT EXISTS citext;

-- ENUMS
CREATE TYPE post_type AS ENUM ('idea', 'challenge');
CREATE TYPE challenge_status AS ENUM ('not_started', 'in_progress', 'complete');
CREATE TYPE reaction_type AS ENUM ('upvote');
CREATE TYPE member_role AS ENUM ('owner', 'member');

-- USERS & PROFILE
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    email           CITEXT UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    full_name       TEXT,
    nickname        TEXT,
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE verification_codes (
    email           citext unique not null,
    code            varchar(8) not null,
    expires         timestamp not null
);

-- SKILLS / BRAIN TYPES
CREATE TABLE skills (
    id      SERIAL PRIMARY KEY,
    label   TEXT UNIQUE NOT NULL
);

CREATE TABLE user_skills (
    user_id   INT REFERENCES users(id) ON DELETE CASCADE,
    skill_id  INT REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, skill_id)
);

-- SOCIAL GRAPH
CREATE TABLE user_follows (
    follower_id INT REFERENCES users(id) ON DELETE CASCADE,
    followee_id INT REFERENCES users(id) ON DELETE CASCADE,
    followed_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (follower_id, followee_id),
    CHECK (follower_id <> followee_id)
);

-- POSTS (ideas & challenges)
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

-- CHALLENGES (for posts.type='challenge')
CREATE TABLE challenges (
    post_id        INT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
    status         challenge_status DEFAULT 'not_started',
    deadline       DATE,
    max_team_size  INT CHECK (max_team_size > 0)
);

-- CATEGORIES & TAGGING
CREATE TABLE categories (
    id    SERIAL PRIMARY KEY,
    name  TEXT UNIQUE NOT NULL
);

CREATE TABLE post_categories (
    post_id     INT REFERENCES posts(id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, category_id)
);

-- REACTIONS
CREATE TABLE reactions (
    id         SERIAL PRIMARY KEY,
    post_id    INT REFERENCES posts(id) ON DELETE CASCADE,
    user_id    INT REFERENCES users(id) ON DELETE CASCADE,
    kind       reaction_type NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE (post_id, user_id, kind)
);

-- COMMENTS
CREATE TABLE comments (
    id              SERIAL PRIMARY KEY,
    post_id         INT REFERENCES posts(id) ON DELETE CASCADE,
    author_id       INT REFERENCES users(id) ON DELETE CASCADE,
    parent_comment  INT REFERENCES comments(id) ON DELETE CASCADE,
    body_md         TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now()
);

-- TEAMS (for challenges)
CREATE TABLE teams (
    id           SERIAL PRIMARY KEY,
    challenge_id INT REFERENCES challenges(post_id) ON DELETE CASCADE,
    name         TEXT NOT NULL,
    description  TEXT,
    created_by   INT REFERENCES users(id),
    created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE team_members (
    team_id     INT REFERENCES teams(id) ON DELETE CASCADE,
    user_id     INT REFERENCES users(id) ON DELETE CASCADE,
    role        member_role DEFAULT 'member',
    joined_at   TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (team_id, user_id)
);

-- PROJECTS
CREATE TABLE projects (
    id            SERIAL PRIMARY KEY,
    team_id       INT REFERENCES teams(id) ON DELETE SET NULL,
    challenge_id  INT REFERENCES challenges(post_id) ON DELETE SET NULL,
    name          TEXT NOT NULL,
    description   TEXT,
    repo_url      TEXT,
    status        TEXT,
    updated_at    TIMESTAMPTZ DEFAULT now()
);

-- NOTIFICATIONS
CREATE TABLE notifications (
    id             SERIAL PRIMARY KEY,
    recipient_id   INT REFERENCES users(id) ON DELETE CASCADE,
    actor_id       INT REFERENCES users(id),
    post_id        INT REFERENCES posts(id),
    comment_id     INT REFERENCES comments(id),
    type           TEXT NOT NULL, -- e.g. 'reaction', 'comment'
    created_at     TIMESTAMPTZ DEFAULT now(),
    is_read        BOOLEAN DEFAULT FALSE
);

-- INDEXES (optional, but help performance)
CREATE INDEX idx_posts_type_created ON posts(type, created_at DESC);
CREATE INDEX idx_posts_author_created ON posts(author_id, created_at DESC);
CREATE INDEX idx_reactions_post_kind ON reactions(post_id, kind);
CREATE INDEX idx_comments_post_time ON comments(post_id, created_at);
