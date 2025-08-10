# Public Service Innovators for Developers
The solution is built on a modern, full-stack architecture with a clear separation of concerns between the frontend and backend. The frontend is a Single Page Application (SPA) built with React 18 and leverages Vite as its build tool, providing a fast development experience. The UI is constructed using a combination of Radix UI primitives for accessible components and Tailwind CSS for utility-first styling, ensuring a responsive and polished user interface. The application features rich text editing capabilities through TipTap, a headless editor framework, and includes data visualization with react-wordcloud. The backend is a Node.js/Express.js application written in TypeScript, providing a robust and type-safe API layer. It utilizes PostgreSQL as the primary database, with Drizzle ORM for schema management and database interactions. Authentication is implemented using JSON Web Tokens (JWT) and bcrypt for password hashing. The architecture follows RESTful principles and includes features like file uploads (via Multer), email functionality (Nodemailer/Resend), and integration with OpenAI's API for AI capabilities. The application is containerization-ready and follows modern development practices with comprehensive testing using Jest. The tech stack is chosen for its developer experience, type safety, and scalability, making it well-suited for building a maintainable and performant web application.

 ![Project Architecture](readme-images/architecture1.png)
 
 Website: [OPS Brainworks](https://project-4-utm-solutions.onrender.com/)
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
