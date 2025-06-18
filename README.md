# Public Service Innovators

> _Note:_ This document is intended to be relatively short. Be concise and precise. Assume the reader has no prior knowledge of your application and is non-technical.

## Partner Intro
- **Name**: John Leadston
- **Email**: john.leadston@ontario.ca

John Leadston is a project manager at Ontario Parks. He is responsible for managing and overseeing public service initiatives and solutions.

## Description about the project
Public Service Innovators is built to help members of the Ontario Public Service share ideas and collaborate more openly. It offers a safe space where people can post and discuss unique perspectives on issues and solutions to improve public service. Users can choose to post anonymously or with their identity, so no one has to worry about backlash from managers. Beyond conversation, the platform also helps turn these discussions into actionable projects, offering tools to manage and track progress, making it easier for OPS employees to bring solutions to life.

## Key Features
1. **User Management**
   - Secure user authentication and authorization
   - User profile management

2. **Post Challenges**
   - Post challenges anonymously or with their identity
   - Discuss unique perspectives on issues and solutions to improve public service

3. **Turn Challenges into Projects**
   - Turn challenges into projects
   - Track project progress
   - Collaborative task assignment

## Instructions
 * Clear instructions for how to use the application from the end-user's perspective
 * How do you access it? For example: Are accounts pre-created or does a user register? Where do you start? etc. 
 * Provide clear steps for using each feature described in the previous section.
 * This section is critical to testing your application and must be done carefully and thoughtfully.


## Development requirements

 - **Node.js**
 - **npm**
 - **PostgreSQL**
 - **Git**
 - **Development Tools**:
    - VS Code or any TypeScript/Javascript-compatible IDE
    - PostgreSQL client

# Environment Setup

The project is structured with a **`backend`** and **`frontend`**. You’ll need to run both separately in **two terminal windows**.
Below are the steps to run the project.
---

## Step 1. Clone the Repository

```bash
git clone https://github.com/csc301-2025-y/project-4-utm-solutions.git
cd project-4-utm-solutions
```

---

## Step 2. Backend Setup

### a. Navigate to the backend directory:

```bash
cd backend/api
```

### b. Install dependencies:

```bash
npm install
```

### c. Set up environment variables:

```bash
cp .env.example .env
```

> Open `.env` in a text editor and fill in your database credentials and configuration values.

### d. (Optional) Set up the database schema:

If your database is empty, push the schema:

```bash
npm run db:push
```

### e. Start the backend server:

```bash
npm run dev
```

> Keep this terminal window open. The backend will run at [http://localhost:3001](http://localhost:3001) or optionally the port set in your `.env`. 

---

## Step 3. Frontend Setup

> Open a **new terminal window or tab** for this part.

### a. Navigate to the frontend directory:

```bash
cd project-4-utm-solutions/frontend/my-react-app
```

### b. Install dependencies:

```bash
npm install
```

### c. Start the frontend development server:

```bash
npm run dev
```

> The frontend will run at [http://localhost:5173](http://localhost:5173) or the port specified by Vite.

---

## Step 4. All Set!

The project should now be running with both backend and frontend servers. You can begin development and testing locally.
    

## Deployment and Github Workflow
We keep things organized by tracking our tasks in Jira and working on separate branches for each new feature. When you're ready to merge your code, create a pull request to the main branch. Both the project lead and another team member working on the same part of the app will review your changes before the project lead merges everything together. This way, we catch issues early and keep our code consistent across the project.

## Coding Standards and Guidelines
 - Use meaningful and clear variable and function names; avoid ambiguous or reused identifiers.
 - Follow TypeScript best practices
 - Maintain consistent code style
 - Document all public APIs

## Licenses
 - **License**: GPL-3 license