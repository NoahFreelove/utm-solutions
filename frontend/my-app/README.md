# 🌐 Frontend – Government Project Portal

This is the **React + Vite** frontend for our government project. It is located in the `frontend/my-app` folder.

## 🚀 Quick Start

### ✅ 1. Prerequisites

Make sure you have the following installed:

* [Node.js (v18+ recommended)](https://nodejs.org/)
* [Git](https://git-scm.com/)
* A code editor (e.g., [VS Code](https://code.visualstudio.com/))

---

### 📦 2. Installation

```bash
cd frontend/my-app
npm install
```

This will install all dependencies from `package.json`.

---

### 🧪 3. Running the App Locally

```bash
npm run dev
```

Then open your browser and go to:

```
http://localhost:5173
```

---

### 🏠 4. Folder Structure

```
my-app/
├── public/            # Static assets
├── src/               # Application source code
│   ├── components/    # Reusable UI components
│   ├── pages/         # Page-level components (e.g., Dashboard.jsx)
│   ├── context/       # Global state with React Context
│   ├── services/      # API logic (e.g., axios config)
│   └── App.jsx        # Root component
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

### 🔑 5. Environment Variables

Create a `.env` file in `my-app/` and add any necessary keys:

```env
VITE_API_URL=http://localhost:3000
```

Make sure `.env` is **not committed** to Git (already in `.gitignore`).

---

### 👥 6. Team Workflow

* Always pull from `main` before starting a new task.
* Create feature branches:

  ```
  git checkout -b feature/login-page
  ```
* Open pull requests for review.
* Keep your code clean and modular (reusable components, clear naming).

---

### 🧼 7. Code Formatting & Linting

We recommend setting up the following VS Code extensions:

* **ESLint**
* **Prettier**

You can also run:

```bash
npx eslint .
```

---

### 🛠️ Common Commands

| Command           | Purpose                 |
| ----------------- | ----------------------- |
| `npm run dev`     | Start local dev server  |
| `npm run build`   | Build production bundle |
| `npm run preview` | Preview built app       |

---

### 📣 Questions?

Contact the project lead or check `README.md` updates if you're unsure.

---


### React + Vite (DEFAULT README.md)

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

### Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.