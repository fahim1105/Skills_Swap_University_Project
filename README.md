# Skill Swap - Peer Student Skill Sharing Platform
Course: **Information System Design and Software Engineering**

Skill Swap is a full-stack web application designed for university students to exchange technical skills with each other for free (e.g., swapping HTML/CSS expertise for JavaScript or Machine Learning foundations).

---

## 1. System Architecture & Tech Stack

### Frontend (React + Vite)
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS & daisyUI semantic design tokens
- **Routing**: React Router (DOM v6) with layout routing and role-based guards
- **Authentication**: Firebase Authentication (Email/Password & Google Sign-In)
- **State Management & Notifications**: React Context API, `react-hot-toast`, `sweetalert2`
- **Visuals & Charts**: `lucide-react` icons, `recharts` for analytics, `react-countup` for statistics, `framer-motion` for transitions
- **Date Handling & HTTP**: `date-fns`, `axios` with interceptors attaching Firebase Bearer ID tokens

### Backend (Node.js & Express)
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication Verification**: Firebase Admin SDK (`firebase-admin`) verifying ID tokens on all protected routes
- **Authorization**: User roles (`member`, `admin`) and suspension state (`isBanned`) strictly enforced from MongoDB

---

## 2. Strict Design Rules Adherence

1. **Zero Static Colors in Components**:
   No hardcoded hex, rgb, hsl, or static Tailwind palette classes (such as `bg-blue-500`, `text-gray-700`, `text-white`) exist in components. The entire UI uses daisyUI semantic tokens:
   `primary`, `secondary`, `accent`, `neutral`, `base-100`, `base-200`, `base-300`, `base-content`, `info`, `success`, `warning`, `error` (and `-content` variants).

2. **Central Theme File**:
   All color tokens for both **Light** and **Dark** modes are configured centrally in:
   [client/src/styles/index.css](file:///Users/asifalfatthafahim/Desktop/SkillsSwap/client/src/styles/index.css)
   Modifying any variable in this single file instantly updates the theme across the whole website.

3. **Central Google Font**:
   The primary font (`Plus Jakarta Sans`) is imported once in [client/src/styles/index.css](file:///Users/asifalfatthafahim/Desktop/SkillsSwap/client/src/styles/index.css) and mapped globally to `--font-family`.

4. **Zero Gradients & Zero Emojis**:
   No CSS gradients (`bg-gradient`, `linear-gradient`) or emojis are used in code or UI text. All icons are rendered cleanly using `lucide-react`.

5. **Theme Switcher**:
   Navbar includes a one-click light/dark theme switch that sets the `data-theme` attribute and persists the preference in `localStorage`.

---

## 3. Layout Hierarchy & Route Guards

Single route configuration: [client/src/routes/routes.jsx](file:///Users/asifalfatthafahim/Desktop/SkillsSwap/client/src/routes/routes.jsx)

| Layout | Structure | Pages Using Layout | Access Rule |
| :--- | :--- | :--- | :--- |
| **MainLayout** | Navbar + Page + Footer | Home, Explore Skills, Skill Details, How It Works, About, My Skills, Availability, Requests, Profile | Public & Member |
| **NoFooterLayout** | Navbar + Page | Member Dashboard, In-App Chat | Member (`PrivateRoute`) |
| **AdminLayout** | Admin Sidebar + Topbar | Admin Dashboard, Manage Users, Manage Skills, Categories, Safety Reports | Admin (`AdminRoute`) |
| **BlankLayout** | Page Only | Login, Register, 404 Not Found | Guest (`GuestRoute`) & Public |

### Route Guards:
- **`PrivateRoute`**: Redirects unauthenticated users to `/login` and saves intended destination (`location.state.from`) to redirect back after login.
- **`GuestRoute`**: Prevents logged-in members from re-accessing `/login` or `/register`, forwarding them to `/dashboard`.
- **`AdminRoute`**: Restricts administrative pages exclusively to users with `role: 'admin'`.

---

## 4. Environment Variables Setup

### Server: `server/.env`
```env
PORT=5000
MONGODB_URI=mongodb+srv://SkillsSwapDB:7hr4n62n4c8uvr6g@cluster0.mcccn4v.mongodb.net/mess-manager?retryWrites=true&w=majority&appName=Cluster0&maxPoolSize=10&minPoolSize=1&maxIdleTimeMS=10000
CLIENT_URL=http://localhost:5173

# Firebase Admin Configuration
FIREBASE_PROJECT_ID=skillsswap-d01c0
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-fbsvc@skillsswap-d01c0.iam.gserviceaccount.com
FIREBASE_DEV_MODE=false
```

### Client: `client/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=AIzaSyA2bvrbWOFziYQ1jPNPqMTOVsp1wYFNCEU
VITE_FIREBASE_AUTH_DOMAIN=skillsswap-d01c0.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=skillsswap-d01c0
VITE_FIREBASE_STORAGE_BUCKET=skillsswap-d01c0.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=100443067629
VITE_FIREBASE_APP_ID=1:100443067629:web:7a1c4e6997930c2d0aa8e4
```

---

## 5. How to Run the Project

### 1. Run the Backend Server
```bash
cd server
npm install
npm run seed     # Seeds 8 categories, admin user, 10 student members, skills, slots & chat
npm start        # Starts server on http://localhost:5000
```

### 2. Run the Frontend Client
```bash
cd client
npm install
npm run dev      # Starts client on http://localhost:5173
```

### 3. Build for Production
```bash
cd client
npm run build    # Produces optimized production bundle in client/dist
```

---

## 6. University Viva & Evaluation Accounts

The platform includes seed accounts and a **1-Click Quick Demo Login** on the login page for rapid viva demonstrations:

| Account Type | Email | Name | Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@skillswap.edu` | Campus Admin | Full access to Admin Panel (`/admin`), user ban/unban, skill moderation, category management, analytics |
| **Student Member 1** | `alex@student.edu` | Alex Rivera | Teaches React & HTML5; has scheduled availability slots, pending proposals, and live chat |
| **Student Member 2** | `sophia@student.edu` | Sophia Chen | Teaches Python & Machine Learning; accepted swap partner with Alex |
| **Student Member 3** | `marcus@student.edu` | Marcus Johnson | Teaches Figma UI/UX prototyping & Design Systems |

---

## 7. Key Features Implemented

1. **Mutual Skill Exchange & Suggested Matches**:
   - Members list skills they teach and what they want to learn.
   - Algorithms match students who reciprocally teach what each other wants.
2. **Availability Scheduler with Overlap Validation**:
   - Weekly recurring days or one-time calendar dates with start/end time.
   - Algorithm guarantees no double-booking or overlapping time slots for the same student.
3. **Swap Proposals & Booking Lifecycle**:
   - Status transitions: `pending` → `accepted` (slot booked) → `completed` (or `rejected`/`cancelled` which automatically frees the slot).
4. **In-App Real-Time Polling Chat**:
   - Polling every 3 seconds for accepted swap sessions without heavy WebSocket overhead.
5. **Content Moderation & Reports**:
   - Students report suspicious skills or abusive behavior.
   - Administrators review reports to dismiss, remove skills, or suspend accounts.
