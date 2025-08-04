# Public Service Innovators
Website: [OPS Brainworks](https://project-4-utm-solutions.onrender.com/)

## Partner Intro
- **Name**: John Leadston
- **Email**: john.leadston@ontario.ca

John Leadston is a project manager at Ontario Parks. He is responsible for managing and overseeing public service initiatives and solutions.

## Description about the project
Public Service Innovators is built to help members of the Ontario Public Service share ideas and collaborate more openly. It offers a safe space where people can post and discuss unique perspectives on issues and solutions to improve public service. Users can choose to post anonymously or with their identity, so no one has to worry about backlash from managers. Beyond conversation, the platform also helps turn these discussions into actionable projects, offering tools to manage and track progress, making it easier for OPS employees to bring solutions to life.

### User Stories and Accessibility Report
You can find the user stories and accessibility report in the following files: [UserStoryUpdate.md](deliverables/D2/UserStoryUpdate.md), [AccessibilityReport.md](deliverables/D2/AccessibilityReport.md)

## AI Report
Part of this project was to implement features using AI. The development team split into two subgroups who each worked on features to enhance the user experience of the website:

### Subgroup 1

#### About Subgroup 1's AI Solution
Subgroup 1 worked on two features. The first one was an 'Enhance with AI' button that helps improve the accessibility and quality of user-generateed posts. It simplifies overcomplicated language and makes posts easier to read and understand.

The second feature was a 'Brainstorm' button in the projects page, that helped people generate ideas for new projects. It would put sticky notes under the idea board, which consisted of the following categories: Key Questions, Focus, and Resources.

#### How to use it
- For the first feature, navigate to the 'Create a New Post' page. Give your post a title, and type whatever you want in the textbox. You should see a purple button with the text 'Enhance with AI' near the bottom. Click on it, and AI will be used to enhance both the title and the content of your post to make it clearer and more accessible.
- For the second feature, navigate to a new project, or create a project for yourself. Click on the brainstorm button in the top right. You should see a number of ideas show up, and you should have the ability to approve or remove the idea. 

#### Setup and Dependencies
If you are using the deployed website no action is required on your part. But if you are deploying the site yourself you will just have to install the `package.json` dependencies in the backend and put your OPEN_AI_API_KEY in the `.env` file.

#### Performance Results
For the first feature, the feature performed well with the 'Enhance with AI' enhancing the post appropriately every single time. 

Howevever, for the second (Brainstorm) feature, it worked most of the time but it would have a small error where the AI response is not parsed well, leading to the generated ideas under the Key Questions category of the Idea Board showing up under one sticky note, rather than each one having their own sticky note. 

### Subgroup 2

#### About Subgroup 2's AI Solution
Subgroup 2 worked on a AI Chatbot which helped users with site navigation. It doesn't just tell you where things are, but it provides easy to press buttons to navigate to those places. The goal of this feature was to help people who find the site confusing or those with motor or visual disabilities to find the site more accessible.

#### How to use it
At the bottom right corner of the site you will see a black circle button which you can press to activate the assistant. From there you can ask it questions about finding site resources. As of now its limited to finding pages but we plan to expand it to be able to have search function as well. 

#### Setup and Dependencies
If you are using the deployed website no action is required on your part. But if you are deploying the site yourself you will just have to install the `package.json` dependencies in the backend and put your OPEN_AI_API_KEY in the `.env` file.

#### Performance Results
We have found from our testing that the tool works very well and provides the user with relevant resources almost every time. However due to it only having access to top-level pages and not subpages (like links to individual posts for instance), it may not always provide detailed results. We have also found that since we only provided it with the links to our webpages, sometimes it hallucinates steps on getting to that page manually which could lead to user confusion.


## Key Features
1. **User Management**
   - Secure user authentication and authorization
   - Profile management
   - User profile management
   
**Intention of the feature:**
   - Allow users to register, log in, and manage their profiles.

2. **Posts and Socializing**
   - Post challenges and ideas anonymously or with their identity
   - Discuss unique perspectives on issues and solutions to improve public service
   
**Intention of the feature:**
   - Enable users to create, view, and interact with posts, fostering a collaborative environment for sharing ideas and solutions.
   - Users can comment on posts, upvote or downvote them, and engage in discussions to refine ideas and solutions.

3. **Turn Challenges into Projects**
   - Turn challenges into projects
   - Track project progress
   - Collaborative task assignment
   
**Intention of the feature:**
   - Allow users to convert accepted solutions to challenges into projects, enabling them to manage tasks, discussions, and progress tracking in a collaborative environment.
   - Users can brainstorm, assign tasks, and track the project's progress, ensuring a structured approach to implementing solutions.

## Instructions

### User Management:
1. To visit the website, go to the following website: [OPS Brainworks](https://project-4-utm-solutions.onrender.com/) (https://project-4-utm-solutions.onrender.com/).
2. If you are a new user, you can register by clicking on the "Register" button in the top right corner of the homepage. Enter in your details and create an account. After a successful registration, go to the login tab and log in with your new account.
3. If you are an existing user, you can log in by clicking on the "Login" button in the top right corner of the homepage.
4. Once you are logged in you will be automatically redirected to your Dashboard. From there you can access all the features of the website.

Currently, the website is accepting all emails, but after deployment, only emails from the Ontario Public Service domain will be accepted.


### Posts and Socializing:
1. To create a new post, find the sidebar navigation on the left side of the screen and click on "Create a New Post". This will bring you to a form where you can enter the title and content of your post. Press "Create" to submit your post.
2. To find existing posts find the sidebar and press the "Explore" button. This will take you to a page where you can see all the posts made by other users, and you can filter by recent, most popular, or by post type (Ideas or Challenges).
3. If you click on a post you will be able to see the post details, including the title, content, author, and comments. You can also add your own comment by typing in the comment box at the bottom of the post and pressing "Post Comment". When in this post view you can also upvote or downvote the post by clicking on "Up" or "Down" buttons in the post header.

### Turn Challenges into Projects:
This feature allows users to convert promising solutions from challenges into collaborative projects. The system provides a complete project management environment where teams can work together anonymously to implement their ideas.

**How Solution Promotion Works:**
1. **Solution Selection**: When viewing a challenge (either from the Explore page or Featured Challenge), users can see all submitted solutions with their pros/cons and community feedback.
2. **Promotion Process**: Click the "Promote to Project" button on a solution to convert it into a project. You'll need to provide a project name and description. This is only available to the author of the challenge, i.e only the person who created the challenge can promote a solution to a project.
3. **Team Formation**: The system automatically creates an anonymous team and adds the challenge author as the project owner.
4. **Project Launch**: Once promoted, the project enters the brainstorming phase and becomes accessible to other users who can join the team.

**Project Management Features:**
- **Three-Phase Lifecycle**: Projects progress through Brainstorming → Development → Done phases
- **Anonymous Collaboration**: All team members work under anonymous aliases to encourage open participation
- **Ideation Board**: Collaborative space for generating and organizing ideas during brainstorming
- **Task Management**: Create, assign, and track project tasks with due dates and descriptions
- **Team Chat**: Built-in chatroom for real-time team communication
- **Skills Overview**: View team members' strengths and project requirements

**Instructions:**
1. **Finding Projects**: Navigate to the "Projects" page to browse active projects by stage (Brainstorming, Development, Completed) or filter by your interests.
2. **Joining a Project**: Click on any project card to view details and join the team.
3. **Managing Your Project**: Use the tabbed interface to switch between Ideation, Tasks, Team Skills, Chat, and Finished sections.
4. **Adding Ideas**: During brainstorming, contribute ideas categorized as Key Questions, Focus Areas, or Resources.
5. **Task Creation**: In the development phase, create and manage tasks with titles, descriptions, and due dates.
6. **Team Communication**: Use the integrated chatroom to discuss progress, share updates, and coordinate with team members.
7. **Project Completion**: When ready, vote to advance the project to the next stage. Projects automatically progress when a majority of team members vote.


## Deployment and Github Workflow
We keep things organized by tracking our tasks in Jira and working on separate branches for each new feature. When you're ready to merge your code, create a pull request to the main branch. Both the project lead and another team member working on the same part of the app will review your changes before the project lead merges everything together. This way, we catch issues early and keep our code consistent across the project.

### Coding Standards and Guidelines
- Use meaningful and clear variable and function names; avoid ambiguous or reused identifiers.
- Follow TypeScript best practices.
- Maintain consistent code style.
- Document all public APIs.

## Licenses
- **License**: GPL-3 license: see [LICENSE](LICENSE).
  We chose the GPL-3 license to ensure that our project remains open source and that any derivative works also remain open source.
- **Third-party libraries**: see [package.json](backend/api/package.json) for a list of third-party libraries used in the project.


## Screenshots
Login Page
![img.png](readme-images/login_page.png)
Profile Management
![img.png](readme-images/profile_management.png)
User Profile Page
![img.png](readme-images/user_profile.png)
Explore Page
![img.png](readme-images/explore_page.png)
Post Creation Page
![img.png](readme-images/post_creation.png)
Challenge Page With Solutions
![img.png](readme-images/challenge_page.png)
Project Explore Page
![img.png](readme-images/project_explore.png)
Project Management Page
![img.png](readme-images/project_management.png)
Super Admin Page
![img.png](readme-images/super_admin.png)




# Technical Setup:

### Development requirements

 - **Node.js**
 - **npm**
 - **PostgreSQL**
 - **Git**
 - **Development Tools**:
    - VS Code or any TypeScript/Javascript-compatible IDE
    - PostgreSQL client

## Environment Setup

The project is structured with a **backend** and **frontend**. You'll need to run both separately in **two terminal windows**. Below are the steps to run the project.

---

### Step 1. Clone the Repository

```bash
git clone https://github.com/csc301-2025-y/project-4-utm-solutions.git
cd project-4-utm-solutions
```

---

### Step 2. Backend Setup

#### a. Navigate to the backend directory:

```bash
cd backend/api
```

#### b. Install dependencies:

```bash
npm install
```

#### c. Set up environment variables:

```bash
cp .env.example .env
```

> Open `.env` in a text editor and fill in your database credentials and configuration values.

#### d. Set up the database schema:

If your database is empty, push the schema:

```bash
npm run db:push
```

#### e. Start the backend server:

```bash
npm run dev
```

> Keep this terminal window open. The backend will run at [http://localhost:3001](http://localhost:3001) or optionally the port set in your `.env`. 

---

### Step 3. Frontend Setup

> Open a **new terminal window or tab** for this part.

#### a. Navigate to the frontend directory:

```bash
cd project-4-utm-solutions/frontend/my-react-app
```

#### b. Install dependencies:

```bash
npm install --legacy-peer-deps
```

#### c. Start the frontend development server:

```bash
npm run dev
```

> The frontend will run at [http://localhost:5173](http://localhost:5173) or the port specified by Vite.

---

### Step 4. All Set!

The project should now be running with both backend and frontend servers. You can begin development and testing locally.

## Test Setup

The unit and integration tests are written using Jest and Supertest. They can be run directly from the terminal using the steps below. Please note that some tests may fail due to timeout errors; however, under ideal conditions, all tests should pass.

---

### Step 1. Navigate to the backend directory:

```bash
cd backend/api
```

### 2. Set up environment variables:

```bash
cp .env.example .env
```

> Open `.env` in a text editor and fill in your database credentials and configuration values.

### 3. Build the testing environment:

```bash
npm run build
```

### 4. Set up the database schema:

If your database is empty, push the schema:

```bash
npm run db:push
```

### 5. Set up the database schema:

Plant the seed into the db

```bash
npm run seed
```

### 6. Run the Tests:

```bash
npm test
```
## Further Comments on Testing

Comprehensive testing was implemented using a mix of automated tools to ensure the reliability and performance of the application. Unit and integration tests were written with **Jest** and **Supertest**, achieving approximately **70% code coverage**. For UI validation, **Selenium** scripts were used to navigate and interact with key pages to confirm expected behavior. In addition, a **JMeter** script was developed to verify that the system can handle light load without performance degradation. All testing scripts and results are organized in the `test-assets` folder.

<img width="1373" height="697" alt="Coverage1" src="https://github.com/user-attachments/assets/70cad057-815a-44ab-bcff-b646412c2272" />
<img width="1333" height="813" alt="Coverage2" src="https://github.com/user-attachments/assets/de986afb-f09e-4b7d-8ad1-f198ed8f4c27" />
<img width="742" height="217" alt="Coverage3" src="https://github.com/user-attachments/assets/f904ba89-473b-4fb1-a6e4-d9fc8bf2f07d" />

