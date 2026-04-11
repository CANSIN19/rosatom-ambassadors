# ⚛️ Rosatom Ambassadors Platform

A high-performance, responsive landing page and administrative management system for the **Rosatom Ambassadors** program. Designed for international engagement, promote sustainable energy education, and manage a global network of ambassadors with full localization support.

## 🌟 Key Features

### 🌐 Public Platform

- **Refined UI/UX**: Built with **Svelte 5 (Runes)**, **Tailwind CSS v4**, and **DaisyUI v5** for a premium look and feel.
- **🌍 Full Internationalization (i18n)**: Seamless English and Russian support with persistent language preferences.
- **📈 Global Network Map**: Interactive Leaflet-based visualization showcasing ambassadors across the globe.
- **🏆 Ambassador Honors**: Dedicated section for recognized ambassadors with a relational awards system.
- **📱 Responsive by Design**: Flawless experience across mobile, tablet, and desktop.

### 🛡️ Secure Admin Panel

- **Relational Data Management**: Advanced management for Ambassadors, Universities, Events, and News.
- **Relational Awards System**: Multiple awards per ambassador with full CRUD capabilities.
- **Real-time Statistics**: Instant updates for platform metrics.
- **XSS Protection**: Secure HTML sanitization using `sanitize-html` for all user-generated content.
- **Image Optimization**: Automated image processing and WebP conversion via `sharp`.

### 🏗️ Technical Excellence

- **Database**: **Turso (LibSQL)** for ultra-fast, edge-compatible database operations.
- **ORM**: **Drizzle ORM** with 100% type safety and relational mappings.
- **Auth**: Secure session management via **Lucia Auth**.
- **Code Quality**: Strict ESLint rules via **@antfu/eslint-config** and zero-error `svelte-check` status.

## 🛠 Tech Stack

- **Core**: [SvelteKit 2](https://kit.svelte.dev/)
- **State Management**: Svelte 5 Runes
- **Styling**: Tailwind CSS v4, DaisyUI v5
- **Database**: Turso (LibSQL)
- **ORM**: Drizzle ORM
- **Sanitization**: sanitize-html
- **Authentication**: Lucia Auth (Proprietary protection)
- **Quality Control**: Automated via **Husky** & **lint-staged**
- **Linting**: High-standard rules via **@antfu/eslint-config**
- **Utilities**: Zod (Validation), Sharp (Image Optimization), Lucide Svelte (Icons)

## ⚙️ Development

### Setup

1. **Install Dependencies**:

   ```bash
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env` file based on `.env.example`:

   ```env
   TURSO_CONNECTION_URL=file:local.db
   TURSO_AUTH_TOKEN=your_token
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=secure_password
   ```

3. **Initialize Database**:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

### Command Reference

| Command               | Description                                           |
| :-------------------- | :---------------------------------------------------- |
| `npm run dev`         | Starts development server with auto-migrate/seed      |
| `npm run build`       | Builds the production bundle                          |
| `npm run preview`     | Previews the production build locally                 |
| `npm run check`       | Runs full TypeScript and Svelte diagnostics           |
| `npm run lint`        | Runs ESLint checks                                    |
| `npm run format`      | Automatically fixes linting and style issues          |
| `npm run db:generate` | Generates new migrations from schema changes          |
| `npm run db:migrate`  | Applies pending migrations to the database            |
| `npm run db:seed`     | Seeds the database with initial data                  |
| `npm run db:studio`   | Opens Drizzle Studio for visual management            |
| `npm run deps:check`  | Runs security audits and checks for outdated packages |
| `npm run deps:update` | Updates dependencies and fixes security issues        |

## 📦 Project Structure

```text
/
├── src/
│   ├── lib/
│   │   ├── assets/       # Vite-managed images, logos, and placeholders
│   │   ├── components/   # Reusable Svelte components
│   │   ├── server/       # Server-side logic
│   │   │   ├── db/       # Schema, seed, and migrations data
│   │   │   ├── auth.ts   # Lucia authentication setup
│   │   │   └── data.ts   # Database service layer (CRUD)
│   │   ├── services/     # i18n translations and language logic
│   │   └── stores/       # Svelte stores for global state
│   └── routes/           # Pages and API endpoints
├── static/               # Favicon and public static files
└── migrations/           # Drizzle database migration files
```

## 📄 License

Copyright © 2026 **Erkut Tekoğlu** — All rights reserved.

This project is proprietary software. Unauthorized copying, distribution, or use is strictly prohibited. See the [LICENSE](LICENSE) file for details.
