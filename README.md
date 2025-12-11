

 1. Dashboard (Summary)
- Overview of All Goals: View all your saving goals in an intuitive card-based layout
- Goal Cards Display:
  - Goal Name
  - Target Amount
  - Current Saved Amount
  - Deadline with countdown indicators
  - Priority Level (High/Medium/Low)
  - Category (Shopping, Home, Garden, Car, YouTube, Travel, Emergency, Investment)
  - Visual progress bar showing completion percentage
- Quick Actions: Edit or delete goals directly from the dashboard
- Quick Navigation: Click "View Details" to navigate to the detailed Goals page

2. Goals Page (Add/Edit)
- Create New Goals: Comprehensive form to add new savings goals
- Edit Existing Goals: Modify goal details at any time
- Goal Fields:
  - Goal Name (required)
  - Description (optional, for additional context)
  - Target Amount (required)
  - Current Amount (tracks your progress)
  - Deadline (optional date picker)
  - Priority (High/Medium/Low)
  - Category (8 predefined categories with emoji icons)
- Smart Validation: Ensures data integrity with client-side validation
- Real-time Updates: Changes reflect immediately across the application

3. Savings Progress
- Visual Progress Tracking:
  - Animated progress bars showing completion percentage
  - Color-coded indicators based on progress
  - Amount saved vs. remaining display
- Contribution Management:
  - Add new contributions ("I saved $50 today")
  - Edit existing contribution entries
  - Delete contributions when needed
  - Track contribution history per goal
- Progress Charts:
  - Line charts showing savings growth over time
  - Bar charts comparing different goals
  - Historical data visualization

4. Contributions Log Page
- Comprehensive Transaction History: View all your savings contributions in one place
- Filterable Entries:
  - Date of contribution
  - Associated goal name
  - Amount contributed
  - Personal notes
- CRUD Operations:
  - Create new contribution entries
  - Read/view contribution details
  - Update contribution information
  - Delete contributions
- Search & Filter: Find specific contributions quickly

5. Profile Management
- User Information:
  - Name
  - Email address
  - Profile customization
- Security:
  - Change password functionality
  - Secure authentication
  - Session management
- Preferences:
  - User-specific settings
  - Notification preferences

6. Analytics Dashboard
- Comprehensive Insights:
  - Monthly Savings Chart: Track your savings patterns month by month
  - Category Distribution: Pie chart showing how savings are allocated across categories
  - Deadline Tracker: Visual alerts for goals with approaching deadlines
  - Completion Forecast: See which goals are closest to completion
- Data Visualizations:
  - Interactive charts using Recharts library
  - Real-time data updates
  - Export capabilities for reports
- Smart Recommendations: Get insights on saving patterns and suggestions for optimization

  Tech Stack

 Frontend
- Framework: Next.js 14+ (App Router)
- Language: TypeScript
- Styling: Tailwind CSS

Backend
- Runtime: Node.js
- Framework: Next.js API Routes
- Database: MySQL
- ORM/Query Builder: mysql2/promise
- Authentication: Custom JWT-based authentication
Development Tools


Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher (or yarn/pnpm)
- **MySQL**: v8.0 or higher
- **Git**: For cloning the repository

Installation

1. Clone the Repository

```bash
cd savings-goals
```

2. Install Dependencies

```bash
npm install
# 1. Install dependencies
npm install mysql2 bcryptjs jsonwebtoken recharts lucide-react date-fns
npm install -D @types/bcryptjs @types/jsonwebtoken
mysql -u root -p < database/schema.sql
npm run dev`



```sql
CREATE DATABASE savings_tracker;
USE savings_tracker;
```

2. Create Tables

Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

  Goals Table
```sql
CREATE TABLE goals (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  goal_name VARCHAR(100) NOT NULL,
  description TEXT,
  target_amount DECIMAL(10, 2) NOT NULL,
  current_amount DECIMAL(10, 2) DEFAULT 0,
  deadline DATE,
  priority ENUM('High', 'Medium', 'Low') DEFAULT 'Medium',
  category VARCHAR(50),
  status ENUM('Active', 'Completed', 'Paused') DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

 Contributions Table
```sql
CREATE TABLE contributions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  goal_id INT NOT NULL,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  contribution_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
);
```

## 🔐 Environment Variables

Create a `.env.local` file in the root directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=joyliane  # The password you just set
DB_NAME=savings_tracker
DB_PORT=3306

# JWT Secret (this one is fine for now)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Next.js Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000

```


Running the Application

Development Mode

```bash
npm run dev


The application will be available at `http://localhost:3000`

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

Database Connection Test

Create a test script `lib/db.ts`:

```typescript
import mysql from 'mysql2/promise';

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'savings_tracker',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Test connection on startup
pool.getConnection()
  .then(connection => {
    console.log('✅ Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
  });

export default pool;
```

Project Structure

```
savings-goals/
├── app/
│   ├── analytics/
│   │   └── page.tsx
│   ├── api/
│   │   ├── analytics/
│   │   │   ├── category/
│   │   │   │   └── route.ts
│   │   │   ├── dashboard/
│   │   │   │   └── route.ts
│   │   │   └── monthly/
│   │   │       └── route.ts
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   │   └── route.ts
│   │   │   ├── logout/
│   │   │   │   └── route.ts
│   │   │   └── register/
│   │   │       └── route.ts
│   │   ├── contributions/
│   │   │   ├── [id]/
│   │   │   │   └── route.ts   ← GET/PUT/DELETE (Single contribution)
│   │   │   └── route.ts       ← GET/POST (All contributions)
│   │   ├── goals/
│   │   │   ├── [id]/
│   │   │   │   └── route.ts   ← GET/PUT/DELETE
│   │   │   └── route.ts       ← GET/POST
│   │   └── profile/
│   │       ├── password/
│   │       │   └── route.ts
│   │       └── route.ts
│   │
│   ├── contributions/
│   │   └── page.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   ├── goals/
│   │   └── page.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── profile/
│   │   └── page.tsx
│   ├── progress/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx  
│
├── components/
│   └── layout/
│       └── Sidebar.tsx
│
├── database/
│   └── schema.sql
│
├── lib/
│   ├── auth.ts
│   └── db.ts
│
├── types/
│   └── index.ts
│
├── public/
│   └── favicon.ico
│
├── .env.local
├── .gitignore
├── eslint.config.mjs
├── middleware.ts
├── next-env.d.ts
├── next.config.js
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
├── test-db.js
└── tsconfig.json

```

API Endpoints

Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

Goals
- `GET /api/goals` - Get all goals for authenticated user
- `POST /api/goals` - Create new goal
- `GET /api/goals/[id]` - Get specific goal
- `PUT /api/goals/[id]` - Update goal
- `DELETE /api/goals/[id]` - Delete goal

Contributions
- `GET /api/contributions` - Get all contributions
- `POST /api/contributions` - Add new contribution
- `GET /api/contributions/[id]` - Get specific contribution
- `PUT /api/contributions/[id]` - Update contribution
- `DELETE /api/contributions/[id]` - Delete contribution

Analytics
- `GET /api/analytics` - Get analytics data
- `GET /api/analytics/monthly` - Get monthly savings data
- `GET /api/analytics/category` - Get category distribution

Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile
- `PUT /api/profile/password` - Change password

Usage Guide

Getting Started

1. Register an Account
   - Navigate to `/register`
   - Fill in your name, email, and password
   - Click "Create Account"

2. Login
   - Go to `/login`
   - Enter your credentials
   - You'll be redirected to the dashboard

3. Create Your First Goal
   - Click "Create New Goal" on the dashboard
   - Fill in the required fields:
     - Goal name (e.g., "Dream Vacation")
     - Target amount (e.g., $5000)
     - Select a category (e.g., Travel)
     - Set a deadline (optional)
     - Choose priority level
   - Click "Create Goal"

4. Track Your Progress
   - Add contributions by clicking "Add Savings"
   - Enter the amount you saved
   - Add optional notes
   - Watch your progress bar grow!

5. Analyze Your Savings
   - Visit the Analytics page
   - View charts showing your savings patterns
   - Identify which goals need more attention
   - Celebrate milestones!


## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Verify MySQL is running
mysql --version
mysql -u root -p

# Check connection in MySQL
SHOW DATABASES;
USE savings_tracker;
SHOW TABLES;
```

---
