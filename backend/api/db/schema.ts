// schema.ts
import {
  pgTable,
  serial,
  text,
  integer,
  varchar,
  boolean,
  timestamp,
  date,
  primaryKey,
  pgEnum,
  AnyPgColumn,
  unique,
} from 'drizzle-orm/pg-core';


export const postType = pgEnum('post_type', ['idea', 'challenge']);
export const challengeStatus = pgEnum('challenge_status', [
  'not_started',
  'in_progress',
  'complete',
]);
export const projectStage = pgEnum('project_stage', [
  'brainstorming',
  'development',
  'feedback',
  'done',
]);

export const reactionType = pgEnum('reaction_type', ['upvote', 'downvote']);
export const memberRole = pgEnum('member_role', ['owner', 'member']);
export const notificationType = pgEnum('notification_type', [
  'reaction',
  'comment',
  'solution',
  'invite',
  'join_accept',
  'task_update'
]);

export const users = pgTable('users', {
  id:        serial('id').primaryKey(),
  email:     text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName:  text('full_name'),
  anon_alias: text('anon_alias').notNull().default("Anonymous"),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const verificationCodes = pgTable('verification_codes', {
  email:   text('email').notNull().unique(),
  code:    varchar('code', { length: 8 }).notNull(),
  expires: timestamp('expires', { withTimezone: true }).notNull(),
});

export const userFollows = pgTable(
  'user_follows',
  {
    followerId: integer('follower_id').notNull().references(() => users.id),
    followeeId: integer('followee_id').notNull().references(() => users.id),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.followerId, table.followeeId] }),
  })
);


export const posts = pgTable('posts', {
  id:           serial('id').primaryKey(),
  project_ref:  integer('project_ref'),
  authorId:     integer('author_id').notNull().references(() => users.id),
  type:         postType('type').notNull(),
  isAnonymous:  boolean('is_anonymous').default(false),
  title:        text('title').notNull(),
  bodyMd:       text('body_md').notNull(),
  createdAt:    timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:    timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const categories = pgTable('categories', {
  id:   serial('id').primaryKey(),
  name: text('name').notNull().unique(),
});

export const postCategories = pgTable(
  'post_categories',
  {
    postId:     integer('post_id').notNull().references(() => posts.id),
    categoryId: integer('category_id').notNull().references(() => categories.id),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.postId, table.categoryId] }),
  })
);

export const challenges = pgTable(
  'challenges',
  {
    postId:             integer('post_id').primaryKey().references(() => posts.id),
    status:             challengeStatus('status').default('not_started'),
    acceptedSolutionId: integer('accepted_solution_id').unique(),
  }
);

export const solutions = pgTable('solutions', {
  id:           serial('id').primaryKey(),
  challengeId:  integer('challenge_id').notNull().references(() => challenges.postId),
  authorId:     integer('author_id').notNull().references(() => users.id),
  bodyMd:       text('body_md').notNull(),
  prosMd:       text('pros_md'),
  consMd:       text('cons_md'),
  createdAt:    timestamp('created_at', { withTimezone: true }).defaultNow(),
}, (table) => ({
  uniqueChallengeAuthor: unique("unique_challenge_author").on(table.challengeId, table.authorId),
}));

export const solutionVotes = pgTable('solution_votes', {
  solutionId: integer('solution_id').notNull().references(() => solutions.id),
  voterId:    integer('voter_id').notNull().references(() => users.id),
  feedbackMd: text('feedback_md'),
  createdAt:  timestamp('created_at', { withTimezone: true }).defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.solutionId, table.voterId] }),
}));


export const comments = pgTable('comments', {
  id:            serial('id').primaryKey(),
  postId:        integer('post_id').references(() => posts.id), // only one of postId or solutionId should be set
  solutionId:    integer('solution_id').references(() => solutions.id),
  authorId:      integer('author_id').notNull().references(() => users.id),

  parentComment: integer('parent_comment').references(
    (): AnyPgColumn => comments.id
  ),

  bodyMd:        text('body_md').notNull(),
  createdAt:     timestamp('created_at', { withTimezone: true }).defaultNow(),
});


export const teams = pgTable('teams', {
  id:          serial('id').primaryKey(),
  challengeId: integer('challenge_id').notNull().references(() => challenges.postId),
  name:        text('name').notNull(),
  description: text('description'),
  createdBy:   integer('created_by').references(() => users.id),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
});

export const teamMembers = pgTable('team_members', {
  teamId:   integer('team_id').notNull().references(() => teams.id),
  userId:   integer('user_id').notNull().references(() => users.id),
  role:     memberRole('role').default('member'),
  alias:    text('alias').notNull(),
  revealed: boolean('revealed').default(false),
  joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow(),
}, (table) => ({
  pk: primaryKey({ columns: [table.teamId, table.userId] }),
}));


export const projects = pgTable('projects', {
  id:          serial('id').primaryKey(),
  teamId:      integer('team_id').references(() => teams.id),
  solutionId:  integer('solution_id').unique().references(() => solutions.id),
  name:        text('name').notNull(),
  description: text('description'),
  stage:       projectStage('stage').default('brainstorming'),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).defaultNow(),
});


export const tasks = pgTable('tasks', {
  id:          serial('id').primaryKey(),
  projectId:   integer('project_id').notNull().references(() => projects.id),
  creatorId:   integer('creator_id').references(() => users.id),
  stage:       projectStage('stage').default('brainstorming'),
  title:       text('title').notNull(),
  description: text('description'),
  is_done: boolean().default(false),
  orderIndex:  integer('order_index').default(0),
  dueDate:     date('due_date'),
  createdAt:   timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt:   timestamp('updated_at', { withTimezone: true }).defaultNow(),
});


export const reactions = pgTable('reactions', {
  id:         serial('id').primaryKey(),
  postId:     integer('post_id').notNull().references(() => posts.id),
  userId:     integer('user_id').notNull().references(() => users.id),
  kind:       reactionType('kind').notNull(),
  createdAt:  timestamp('created_at', { withTimezone: true }).defaultNow(),
});


export const notifications = pgTable('notifications', {
  id:            serial('id').primaryKey(),
  recipientId:   integer('recipient_id').notNull().references(() => users.id),
  actorId:       integer('actor_id').references(() => users.id),
  postId:        integer('post_id').references(() => posts.id),
  solutionId:    integer('solution_id').references(() => solutions.id),
  taskId:        integer('task_id').references(() => tasks.id),
  type:          notificationType('type').notNull(),
  createdAt:     timestamp('created_at', { withTimezone: true }).defaultNow(),
  isRead:        boolean('is_read').default(false),
});

export type UserInsert = typeof users.$inferInsert;
export type UserSelect = typeof users.$inferSelect;
