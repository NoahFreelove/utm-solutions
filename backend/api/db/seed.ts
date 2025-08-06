// Write sql queries to seed the database

import { db } from "./index.js";
import { users, teams, teamMembers, solutions, projects, project_tasks, posts, humanInterests, humanAttributes, comments, chatrooms, challenges } from "./schema.js";
import { eq } from "drizzle-orm";


const seed = async () => {
    await db.insert(users).values({
        id:12,
        email:"georgeg@gmail.com",
        passwordHash:"$2b$10$hMYaAFK1ykcyyiaMTNVxguPNHAinitqJV0ZxZs9bHI57IfkcZ4kx6",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });

    await db.insert(users).values({
        id:13,
        email:"superadmin@example.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous",
        adminLevel: 2
    });

        await db.insert(users).values({
        id:14,
        email:"admin@example.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous",
        adminLevel:1
    });

    await db.insert(users).values({
        id:15,
        email:"test+tag@example.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });

        await db.insert(users).values({
        id:16,
        email:"chatuser@example.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });

        await db.insert(users).values({
        id:17,
        email:"outsider@example.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });

            await db.insert(users).values({
        id:100,
        email:"actor@test.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });
    
    await db.insert(users).values({
        id:101,
        email:"recipient@test.com",
        passwordHash:"$2b$10$EMuqkjwnF3gc5TaMG4ybquJoMPtEFx6fNvbpsY9IoOwDy4P/jV1pi",
        first_name:"Test",
        last_name:"User",
        anonAlias:"Anonymous"
    });

    await db.insert(users).values({
        id:149,
        email:"testingalogin@gmail.com",
        passwordHash:"$2b$10$HeQnYKBsHoQltTqbyj4x2.7X3SIW.AVjgNXoYIuY.w8lt.jDg6/5G",
        first_name:"test",
        last_name:"user",
        anonAlias:"Anonymous"
    });

    await db.insert(users).values({
        id:200,
        email:"georgeghob@gmail.com",
        passwordHash:"$2b$10$hMYaAFK1ykcyyiaMTNVxguPNHAinitqJV0ZxZs9bHI57IfkcZ4kx6",
        first_name:"test",
        last_name:"user",
        anonAlias:"Anonymous"
    });

    await db.insert(teams).values({
        id:1,
        name: "Team 1",
    });

    await db.insert(teams).values({
        id:2,
        name: "chatroom",
    });

    await db.insert(teamMembers).values({
        teamId:2,
        userId: 16
    });

    await db.insert(posts).values({
        id:7,
        authorId:101,
        type: "idea",
        isAnonymous: false,
        title: "Test Idea",
        bodyMd: "Some random test"
    })

    await db.insert(posts).values({
        id:54,
        type: "challenge",
        isAnonymous: false,
        title: "This is a title",
        bodyMd: "This is some text"
    })

    await db.insert(posts).values({
        id:200,
        authorId:101,
        type: "challenge",
        isAnonymous: false,
        title: "title",
        bodyMd: "body"
    })

    await db.insert(challenges).values({
        postId: 54,
        featured: true, 
    })

    await db.insert(humanInterests).values({ id: 7, name: "Technology" });
    await db.insert(humanInterests).values({ id: 11, name: "Environment & Parks" });
    await db.insert(humanInterests).values({ id: 12, name: "Community & Culture" });
    await db.insert(humanInterests).values({ id: 13, name: "Transportation" });
    await db.insert(humanInterests).values({ id: 14, name: "Public Safety" });
    await db.insert(humanInterests).values({ id: 15, name: "Accessibility" });
    await db.insert(humanInterests).values({ id: 16, name: "Construction" });
    await db.insert(humanInterests).values({ id: 17, name: "Health & Wellness" });
    await db.insert(humanInterests).values({ id: 18, name: "Infrastructure & Facilities" });
    await db.insert(humanInterests).values({ id: 20, name: "Policy and Governance" });
    await db.insert(humanInterests).values({ id: 21, name: "Education" });
    await db.insert(humanInterests).values({ id: 22, name: "Arts & Entertainment" });
    await db.insert(humanInterests).values({ id: 23, name: "Housing & Urban Development" });
    await db.insert(humanInterests).values({ id: 24, name: "Economic Development" });
    await db.insert(humanInterests).values({ id: 25, name: "Food Security & Agriculture" });
    await db.insert(humanInterests).values({ id: 26, name: "Youth & Family Engagement" });

    await db.insert(humanAttributes).values({ id: 1, name: "Administrative Management", description: "Organizing and overseeing daily operations." });
await db.insert(humanAttributes).values({ id: 2, name: "Creative Design", description: "Crafting visually appealing and original content." });
await db.insert(humanAttributes).values({ id: 3, name: "Tech Savvy", description: "Quickly adapting to and using new technologies." });
await db.insert(humanAttributes).values({ id: 4, name: "Written Communication", description: "Clearly conveying ideas and information in writing." });
await db.insert(humanAttributes).values({ id: 5, name: "Marketing", description: "Promoting products to reach target audiences." });
await db.insert(humanAttributes).values({ id: 6, name: "Innovative Ideas", description: "Generating unique, forward-thinking solutions." });
await db.insert(humanAttributes).values({ id: 7, name: "Numbers and Calculations", description: "Working confidently with numerical data." });
await db.insert(humanAttributes).values({ id: 8, name: "Negotiation", description: "Reaching agreements through persuasion and strategy." });
await db.insert(humanAttributes).values({ id: 9, name: "Public Speaking", description: "Confidently presenting to an audience." });
await db.insert(humanAttributes).values({ id: 10, name: "Effective Writing", description: "Crafting clear and compelling written content." });
await db.insert(humanAttributes).values({ id: 11, name: "Project Management", description: "Planning and executing tasks to meet goals." });
await db.insert(humanAttributes).values({ id: 12, name: "Attention to Detail", description: "Catching small errors and inconsistencies." });
await db.insert(humanAttributes).values({ id: 13, name: "Critical Thinking", description: "Analyzing problems to find logical solutions." });
await db.insert(humanAttributes).values({ id: 14, name: "Resourcefulness", description: "Solving problems with available tools." });
await db.insert(humanAttributes).values({ id: 15, name: "Leadership", description: "Guiding and inspiring others toward a goal." });
await db.insert(humanAttributes).values({ id: 16, name: "Verbal Communication", description: "Strong in getting ideas across leveraging interpersonal communication skills." });
await db.insert(humanAttributes).values({ id: 17, name: "Graphic Communication", description: "Strong in displaying ideas and conveying information through graphical mediums." });
await db.insert(humanAttributes).values({ id: 18, name: "Conflict Resolution", description: "Mediating disagreements and fostering positive outcomes." });
await db.insert(humanAttributes).values({ id: 19, name: "Networking", description: "Building and maintaining meaningful professional connections." });
await db.insert(humanAttributes).values({ id: 20, name: "Strategic Planning", description: "Developing long-term plans aligned with organizational goals." });
await db.insert(humanAttributes).values({ id: 21, name: "Mentoring & Coaching", description: "Supporting the growth and development of others through guidance and feedback." });
await db.insert(humanAttributes).values({ id: 22, name: "Decision-Making", description: "Making informed, timely, and effective choices under pressure." });

    await db.insert(comments).values({
        id: 36,
        bodyMd: "some random comment"
    })

    await db.insert(comments).values({
        id: 37,
        bodyMd: "another random comment"
    })
        await db.insert(solutions).values({
        id:13,
        challengeId:54,
        authorId:200,
        bodyMd:"the is some text",
        isAnonymous: false
    })

        await db.insert(projects).values({
        id:1,
        name: "In Development",
        stage: "development"
    })
    
    await db.insert(projects).values({
        id:3,
        name: "DO NOT DELETE THIS PROJECT",
        stage: "done"
    })
    
    await db.insert(projects).values({
        id:4,
        teamId: 1,
        name: "Project In Brainstorming",
        stage: "brainstorming"
    })
    
    await db.insert(projects).values({
        id:5,
        teamId: 1,
        name: "Test Project",
        stage: "brainstorming"
    })
    
    await db.insert(projects).values({
        id:6,
        teamId: 2,
        name: "Test Project",
        stage: "brainstorming"
    })
    
    await db.insert(projects).values({
        id:90,
        name: "My Promoted Project",
        stage: "brainstorming"
    })

    await db.insert(project_tasks).values({
        id:49,
        projectId: 1,
        title: "Test Task",
        description: "This is a task created during development",
        isDone: false,
        orderIndex: 0
    })

}



seed()
    .then(() => {
        console.log("Seeded successfully");
        process.exit(0);
    })
    .catch((err) => {
        console.error("Seeding failed:", err);
        process.exit(1);
    });