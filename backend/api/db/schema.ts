/**
 * schemas.ts
 * This file holds the postgres schema definitions for the app. Every table we used here is replicated in the supabase database.
 *
 * To replicate changes run: "npm run db:push"
 */
import {
    pgTable,
    pgEnum,
    serial,
    integer,
    text,
    varchar,
    boolean,
    timestamp,
    date,
    primaryKey,
    unique,
    index,
} from 'drizzle-orm/pg-core';

export const postType = pgEnum('post_type', ['idea', 'challenge']);
export const projectStage = pgEnum('project_stage', ['brainstorming', 'development', 'done']);
export const reactionType = pgEnum('reaction_type', ['upvote', 'downvote']);

export const ideaType = pgEnum('idea_type', ['key_questions', 'focus', 'resources']);

export const notificationType = pgEnum('notification_type', [
    'reaction', 'comment', 'solution', 'invite', 'project_task_update', 'project_idea_creation',
]);

export enum NotificationType {
    REACTION = 'reaction',
    COMMENT = 'comment',
    SOLUTION = 'solution',
    INVITE = 'invite',
    PROJECT_TASK_UPDATE = 'project_task_update',
    PROJECT_IDEA_CREATION = 'project_idea_creation'
}

export const proconType = pgEnum('procon_type', ['pro', 'con']);
export const language = pgEnum('language', ['English', 'French']);

/**
 * Users
 * This is the main user table, which holds all the information about users.
 */
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    first_name: text('first_name'),
    last_name: text('last_name'),
    anonAlias: text('anon_alias').notNull().default('Anonymous'),
    avatarUrl: text('avatar_url'),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    adminLevel: integer('admin_level').default(0),
    verified: boolean('verified').default(false),
    language: language('language').default('English'),
    region: text('region'),
    banned: boolean('banned').default(false),
}, t => [unique('users_email_uq').on(t.email)]);


// User profile pictures
export const userProfileImages = pgTable('user_profile_images', {
    userId: integer('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
    cloudinaryPublicId: text('cloudinary_public_id').notNull(),
});

export const verificationCodes = pgTable('verification_codes', {
    email: text('email').primaryKey(),
    code: varchar('code', {length: 8}).notNull(),
    expires: timestamp('expires', {withTimezone: true}).notNull(),
});

export const userFollows = pgTable('user_follows', {
    followerId: integer('follower_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    followeeId: integer('followee_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
}, t => [primaryKey({columns: [t.followerId, t.followeeId]})]);

export const postFollows = pgTable('post_follows', {
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    postId: integer('post_id').notNull()
        .references(() => posts.id, {onDelete: 'cascade'}),
}, t => [primaryKey({columns: [t.userId, t.postId]})]);

export const commentFollows = pgTable('comment_follows', {
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    commentId: integer('comment_id').notNull()
        .references(() => comments.id, {onDelete: 'cascade'}),
}, t => [primaryKey({columns: [t.userId, t.commentId]})]);


export const humanAttributes = pgTable('human_attributes', {
    id: serial('id').primaryKey(),
    name: text('name').unique().notNull(),
    description: text('description'),
}, t => [unique('human_attr_name_uq').on(t.name)]);

export const userAttributes = pgTable('user_attributes', {
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    categoryId: integer('category_id').notNull()
        .references(() => humanAttributes.id, {onDelete: 'cascade'}),
    isWeakness: boolean('is_weakness').default(false),
}, t => [primaryKey({columns: [t.userId, t.categoryId]})]);

export const humanInterests = pgTable('human_interests', {
    id: serial('id').primaryKey(),
    name: text('name').unique().notNull(),
}, t => [unique('human_interests_name_uq').on(t.name)]);

export const userInterests = pgTable('user_interests', {
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    interestId: integer('interest_id').notNull()
        .references(() => humanInterests.id, {onDelete: 'cascade'}),
}, t => [primaryKey({columns: [t.userId, t.interestId]})]);

export const posts = pgTable('posts', {
    id: serial('id').primaryKey(),
    authorId: integer('author_id').references(() => users.id, {onDelete: 'cascade'}),
    type: postType('type').notNull(),
    isAnonymous: boolean('is_anonymous').default(false).notNull(),
    title: text('title').notNull(),
    bodyMd: text('body_md').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow(),
    score: integer('score').default(0).notNull(),
    views: integer('views').default(0).notNull(),
}, t => [
    index('idx_posts_type_created').on(t.type, t.createdAt),
    index('idx_posts_author_created').on(t.authorId, t.createdAt)]);

export const postCategories = pgTable('post_categories', {
    postId: integer('post_id').notNull()
        .references(() => posts.id, {onDelete: 'cascade'}),
    categoryId: integer('category_id').notNull()
        .references(() => humanInterests.id, {onDelete: 'cascade'}),
    projectId: integer('project_id').references(() => projects.id, {onDelete: 'cascade'}),
}, t => [primaryKey({columns: [t.postId, t.categoryId]})]);

export const challenges = pgTable('challenges', {
    postId: integer('post_id').primaryKey()
        .references(() => posts.id, {onDelete: 'cascade'}),
    acceptedSolutionId: integer('accepted_solution_id').unique(),
    featured: boolean('featured').default(false),
});

export const solutions = pgTable('solutions', {
    id: serial('id').primaryKey(),
    challengeId: integer('challenge_id').notNull()
        .references(() => challenges.postId, {onDelete: 'cascade'}),
    authorId: integer('author_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    bodyMd: text('body_md').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow().notNull(),
    editedAt: timestamp('edited_at', {withTimezone: true}),
    isAnonymous: boolean('is_anonymous').default(false).notNull(),
}, t => [
    index('idx_solutions_chal_time')
        .on(t.challengeId, t.createdAt)
]);

export const solutionsProsCons = pgTable('solutions_pros_cons', {
    id: serial('id').primaryKey(),
    solutionId: integer('solution_id').notNull()
        .references(() => solutions.id, {onDelete: 'cascade'}),
    authorId: integer('author_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    title: text('title').notNull(),
    bodyMd: text('body_md').notNull(),
    type: proconType('type').default('pro').notNull(),
    isAnonymous: boolean('is_anonymous').default(false).notNull(),
});

export const solutionVotes = pgTable('solution_votes', {
    solutionId: integer('solution_id').notNull()
        .references(() => solutions.id, {onDelete: 'cascade'}),
    voterId: integer('voter_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    feedbackMd: text('feedback_md'),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
}, t => [primaryKey({columns: [t.solutionId, t.voterId]})]);

export const stage_votes = pgTable('stage_votes', {
    project_id: integer('project_id').notNull().references(() => projects.id, {onDelete: 'cascade'}),
    user_id: integer('user_id').notNull().references(() => users.id, {onDelete: 'cascade'}),
    stage: projectStage('stage').notNull()
}, t => [
    primaryKey({columns: [t.project_id, t.user_id, t.stage]}),
]);
export const comments = pgTable('comments', {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
        .references(() => posts.id, {onDelete: 'cascade'}),
    solutionId: integer('solution_id')
        .references(() => solutions.id, {onDelete: 'cascade'}),
    authorId: integer('author_id')
        .references(() => users.id, {onDelete: 'cascade'}),
    chatroomId: integer('chatroom_id')
        .references(() => chatrooms.id, { onDelete: 'cascade' }),
    parentComment: integer('parent_comment')/*
      .references(() => comments.id, { onDelete: 'cascade' })*/,
    bodyMd: text('body_md').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    editedAt: timestamp('edited_at', {withTimezone: true}),
    isAnonymous: boolean('is_anonymous').default(false).notNull(),
    previousBodyMd: text('previous_body_md'),
    score: integer('score').default(0).notNull(),
    locked: boolean('locked').default(false),
    deletedAt: timestamp('deleted_at', {withTimezone: true}),
}, t => [index('idx_comments_context_time')
        .on(t.postId, t.solutionId, t.createdAt)]);

export const teams = pgTable('teams', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    revealed: boolean('revealed').default(false),
    createdBy: integer('created_by').references(() => users.id),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    projectId: integer('project_id'),
});

export const projects = pgTable('projects', {
    id: serial('id').primaryKey(),
    teamId: integer('team_id')
        .references(() => teams.id, {onDelete: 'set null'}),
    solutionId: integer('solution_id').unique()
        .references(() => solutions.id, {onDelete: 'set null'}),
    name: text('name').notNull(),
    description: text('description'),
    stage: projectStage('stage').default('brainstorming'),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow(),
    finishedAt: timestamp('finished_at', {withTimezone: true}),
});

export const projectInterests = pgTable('project_interests', {
    projectId: integer('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    interestId: integer('interest_id').notNull().references(() => humanInterests.id, { onDelete: 'cascade' }),
}, t => [primaryKey({ columns: [t.projectId, t.interestId] })]);

export const projectRequiredAttributes = pgTable('project_required_attributes', {
    projectId: integer('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
    attributeId: integer('attribute_id').notNull().references(() => humanAttributes.id, { onDelete: 'cascade' }),
}, t => [primaryKey({ columns: [t.projectId, t.attributeId] })]);


export const teamMembers = pgTable('team_members', {
    teamId: integer('team_id').notNull()
        .references(() => teams.id, {onDelete: 'cascade'}),
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    joinedAt: timestamp('joined_at', {withTimezone: true}).defaultNow(),
}, t => [primaryKey({columns: [t.teamId, t.userId]})]);

export const project_tasks = pgTable('project_tasks', {
    id: serial('id').primaryKey(),
    projectId: integer('project_id').notNull()
        .references(() => projects.id, {onDelete: 'cascade'}),
    creatorId: integer('creator_id')
        .references(() => users.id, {onDelete: 'set null'}),
    title: text('title').notNull(),
    description: text('description'),
    isDone: boolean('is_done').default(false),
    orderIndex: integer('order_index').default(0),
    dueDate: timestamp('due_date', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow(),
}, t => [
    index('idx_tasks_project_order').on(t.projectId, t.orderIndex),
    index('idx_tasks_project_status').on(t.projectId),
]);

export const projectIdeas = pgTable('project_ideas', {
    id: serial('id').primaryKey(),
    ownedBy: integer('owned_by').notNull().references(() => users.id, {onDelete: 'cascade'}),
    projectId: integer('project_id').notNull()
        .references(() => projects.id, {onDelete: 'cascade'}),
    body: text('body').notNull(),
    upvotes: integer('upvotes').default(0),
    type: ideaType('type').notNull(),
});

export const reactions = pgTable('reactions', {
    id: serial('id').primaryKey(),
    postId: integer('post_id').notNull()
        .references(() => posts.id, {onDelete: 'cascade'}),
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    kind: reactionType('kind').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
}, t => [unique('reactions_post_user_kind_uq')
        .on(t.postId, t.userId, t.kind)]);

export const commentReactions = pgTable('comment_reactions', {
    id: serial('id').primaryKey(),
    commentId: integer('comment_id').notNull()
        .references(() => comments.id, {onDelete: 'cascade'}),
    userId: integer('user_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    kind: reactionType('kind').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
}, t => [unique('comment_reactions_comment_user_kind_uq')
        .on(t.commentId, t.userId, t.kind)]);

export const notifications = pgTable('notifications', {
    id: serial('id').primaryKey(),
    recipientId: integer('recipient_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    actorId: integer('actor_id').references(() => users.id, {onDelete: 'cascade'}),
    postId: integer('post_id').references(() => posts.id, {onDelete: 'cascade'}),
    commentId: integer('comment_id').references(() => comments.id, {onDelete: 'cascade'}),
    solutionId: integer('solution_id').references(() => solutions.id, {onDelete: 'cascade'}),
    taskId: integer('task_id').references(() => project_tasks.id, {onDelete: 'cascade'}),
    projectIdeaId: integer('project_idea_id').references(() => projectIdeas.id, {onDelete: 'cascade'}),
    type: notificationType('type').notNull(),
    message: text('message').notNull(),
    created_at: timestamp('created_at', {withTimezone: true}).defaultNow(),
    isRead: boolean('is_read').default(false),
});

export const postDrafts = pgTable('post_drafts', {
    id: serial('id').primaryKey(),
    authorId: integer('author_id').notNull()
        .references(() => users.id, {onDelete: 'cascade'}),
    type: postType('type').notNull(),
    title: text('title').notNull(),
    bodyMd: text('body_md').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).defaultNow(),
});

export const settings = pgTable('settings', {
    key: varchar('key', { length: 255 }).notNull(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    value: text('value').notNull(),
}, t => [primaryKey({columns: [t.key, t.userId]})]);

export const reports = pgTable('reports', {
    id: serial('id').primaryKey(),
    reporterId: integer('reporter_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    postId: integer('post_id').references(() => posts.id, { onDelete: 'cascade' }),
    commentId: integer('comment_id').references(() => comments.id, { onDelete: 'cascade' }),
    projectId: integer('project_id').references(() => projects.id, { onDelete: 'cascade' }),
    reportedUserId: integer('reported_user_id').references(() => users.id, { onDelete: 'cascade' }),
    reason: text('reason').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
}, t => [
    index('idx_reports_reporter').on(t.reporterId),
    index('idx_reports_content').on(t.postId, t.commentId)
]);

export const postViews = pgTable(
  "post_views",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow(),
  },
  (t) => [primaryKey({columns: [t.userId, t.postId]})],
);

// Add new chatrooms table definition just before comments table for proper reference
export const chatrooms = pgTable('chatrooms', {
    id: serial('id').primaryKey(),
    projectId: integer('project_id').notNull()
        .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
});