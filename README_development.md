# Public Service Innovators for Developers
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
