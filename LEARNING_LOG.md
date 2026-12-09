# Day 01 Report — Project Setup & Troubleshooting

## What We Accomplished

- Created the project folder structure (`client` for React + Bootstrap 5.3.9 and `server` for Node.js + Express).
- Connected the backend to MongoDB Atlas and verified the live `/api/health` endpoint in the browser.
- Initialized Git and pushed the Day 1 setup safely to GitHub.

## Problems We Ran Into & How We Solved Them

1. **ES Modules vs. CommonJS (`server/package.json`):**  
   By default, Node.js uses `"type": "commonjs"` (legacy), which requires `const express = require("express")` in `server/index.js`. Since this is a modern project, we switched to `"type": "module"` so we can use standard ES `import` statements (`import express from "express"`).

2. **MongoDB Atlas Connection Error (`SRV` vs. `Standard` URI):**  
   We ran into a Mongoose database connection error with the default `mongodb+srv://` link. We solved this in MongoDB Atlas under **Connect → HRCluster** by toggling on the **Legacy / Standard URI String** (`mongodb://...`) and updating `.env`.

3. **Client Vite / Rolldown Binary Error on Windows:**  
   When running `npm run dev` in the `client` folder, Rolldown's Windows native binary (`@rolldown/binding-win32-x64-msvc`) failed to load. After installing the Microsoft Visual C++ Redistributable and restarting, we fixed it by deleting `node_modules` and `package-lock.json` and doing a clean reinstall:
   - `Remove-Item -Recurse -Force node_modules, package-lock.json`
   - `npm install`  
     After that, `npm run dev` ran smoothly and loaded the app in `localhost`.

## Key Concept Learned (`.gitignore`)

We learned how `.gitignore` protects sensitive data. By listing filenames like `.env` (which holds our database username and password) and heavy folders like `node_modules/` in plain text inside `.gitignore`, Git automatically ignores them so secrets are never pushed to GitHub.

# Day 02 Report — Auth Engine, Password Hashing & Custom Middleware

## Key Concepts Learned

- **Password Hashing (`bcryptjs`):** Passwords are salted and hashed inside a Mongoose `pre("save")` hook before hitting MongoDB, and hidden from API queries using `select: false`.
- **Stateless JWT Auth (`jsonwebtoken`):** On login, Express signs a token containing `{ id, role }` using `JWT_SECRET`. Clients send it in the `Authorization: Bearer <token>` header.
- **Custom Express Middleware Chain:** Requests pass through `protect` (verifies token & active account) → `authorize("Admin")` (Role-Based Access Control) → Controller → Centralized `errorHandler` (converts Mongoose/JWT errors into consistent JSON).

# Day 03 Report — Redux Toolkit, Axios Interceptors, Nested Router & Bootstrap 5.3.9 UI Shell

## Key Concepts Learned

- **Redux Toolkit (`configureStore`, `createSlice`, `createAsyncThunk`):** Centralized global state into `authSlice` (user, JWT, login/session thunks) and `uiSlice` (Dark/Light theme, collapsible sidebar). Components dispatch actions and read state using `useSelector` without prop drilling.
- **Axios JWT Interceptors (`axiosClient.js`):** A request interceptor automatically attaches `Authorization: Bearer <token>` to every outgoing HR API request, while a response interceptor catches `401 Unauthorized` errors on protected endpoints to auto-logout expired sessions.
- **Nested Routing (`<Outlet />`) & RBAC `<ProtectedRoute />`:** `<AppLayout />` keeps the Sidebar and TopNavbar mounted once while `<Outlet />` swaps active pages inside the content area. `<ProtectedRoute />` blocks unauthenticated visitors (redirecting to `/login`) and checks `allowedRoles` to block unauthorized roles (redirecting to `/unauthorized`).
- **Bootstrap 5.3.9 Native Theming:** Toggling `<html data-bs-theme="dark" | "light">` via Redux dynamically switches all Bootstrap components and custom Midnight Slate & Electric Indigo CSS variables with zero page reload.

# Day 04 Report — Admin Organization & Jobs CRUD

## Key Concepts Learned

- **Normalized Master Data & `.populate()`:** Modeled Job Titles, INR Pay Grades, Employment Statuses, Departments, and Locations in dedicated Mongoose collections so employees and org units reference them cleanly by `ObjectId`, and used `.populate("parentDepartment", "name code")` to display parent department hierarchy.
- **Schema-Level Business Rules & Case-Insensitive Uniqueness:** Enforced data validation directly in Mongoose schemas—including `maxSalary >= minSalary` on `PayGrade`, 6-digit Indian PIN code validation on `Location`, and case-insensitive unique indexes—handled cleanly through centralized `errorMiddleware.js`.
- **Full CRUD & Bulk Delete Across Backend and Redux:** Built `adminOrgController.js` (`GET`, `POST`, `PUT`, `DELETE`, and `POST /:resource/bulk-delete` via `deleteMany`) guarded by `protect` and `authorize("Admin")`, wired it to `adminSlice.js` with `axiosClient`, and rendered the 5-tab Bootstrap 5.3.9 workspace on `/admin`.

## Day 04 Errors & Corrections

- **Route Not Found (`404`) Before Restart / Mount Check:** Hitting `/api/admin/job-titles` returned `"Route not found"` until `adminRoutes` was saved and mounted before `notFound` in `server/index.js` and the `nodemon` backend server was restarted (`rs`).
- **Missing Bearer Token (`401`) vs. Non-Admin RBAC (`403`):** Calling `/api/admin/*` or `/api/auth/admin-check` without a `Bearer` token returned `401` from `protect`, whereas calling with `arjun`'s (`ESS`) valid JWT token returned `403 Forbidden` from `authorize("Admin")`.
- **VS Code Git `U` Badge vs. Unsaved File:** A `U` indicator on newly created Day 4 files (`Department.js`, `Location.js`, `adminOrgController.js`, `adminRoutes.js`) meant **Untracked** in Git after saving—not unsaved changes—and cleared once staged and committed in Git.

# Day 05 Report — Admin User Management, RBAC Gates & EventEmitter Audit Trail

## Key Concepts Learned

- **User Lifecycle & Account Status Enforcement:** Built Admin user management (`GET`, `POST`, `PUT`, `PATCH /status`, `DELETE`) with search and role/status filters, relying on Mongoose's `pre("save")` hook to hash passwords and `protect` middleware to block `Disabled` accounts.
- **Layered RBAC (UI + Frontend Route + Backend Middleware):** Combined role-filtered sidebar items (`Sidebar.jsx`), Redux-backed `<ProtectedRoute allowedRoles={["Admin"]} />`, and Express `protect` + `authorize("Admin")` guards so unauthorized roles are blocked at every layer.
- **Node.js `EventEmitter` Audit Trail:** Emitted domain events (`user:created`, `user:updated`, `user:status_toggled`, `user:deleted`) from `adminUserController.js` through `auditEmitter` so `auditListener.js` logs events and persists `AuditLog` documents asynchronously.

# Day 06 Report — PIM Employee Schema, Indian Statutory Fields & Multi-Document Transactions

## Key Concepts Learned

- **2026 Indian Statutory Schema & DRY Helpers:** Built `Employee.js` with auto-generated sequential IDs (`PHR-0001` via `Counter.js`), Day 4 master references (`Department`, `JobTitle`, `Location`), linked `userId`, and Indian statutory fields (PAN, masked identifier ending in 4 digits, 12-digit UAN, 10-digit ESIC, and bank IFSC) backed by reusable validation and filtering helpers in `statutoryHelpers.js`.
- **Atomic Multi-Document Transactions (`mongoose.startSession()`):** Executed `Employee` creation and optional `User` login provisioning inside `session.withTransaction()` via a shared `runInTransaction` helper so failures roll back both writes atomically without orphan records.
- **Searchable/Filterable PIM Directory (`/pim`):** Added `employeeSlice.js` and `EmployeesPage.jsx` with live search, Department/Status/Role filtering, an **Add Employee** form with atomic login creation, and RBAC route protection (`Admin`, `Supervisor`).

## Issues Encountered & Fixes Applied

- **Merged Route & Server Code / Relative Import Path:** Split `employeeRoutes.js` and `server/index.js` into separate files, used `../middleware/authMiddleware.js` inside `server/routes/`, and mounted `/api/employees` before `notFound` and `errorHandler`.
- **Thunder Client Address Bar Method Mistake:** Switched the method dropdown to `POST` and kept only `http://localhost:5000/api/auth/login` in the URL field instead of pasting `POST ` into the URL box.
- **Route Placeholder & Selector/Store Wiring on `/pim`:** Replaced `ModulePlaceholderPage` with `EmployeesPage` on `path="pim"` in `App.jsx`, updated `EmployeesPage.jsx` to import `selectAdminItems` from `adminSlice.js`, and registered `employeeReducer` in `client/src/app/store.js`.
