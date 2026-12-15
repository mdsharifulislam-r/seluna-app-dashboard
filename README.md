# Seluna Admin

The admin dashboard for **Seluna**, a travel community app for women. Admins use it to monitor the platform; moderate users, trips and events; and manage deals, plans, subscriptions, push notifications, admin accounts and legal pages.

**Stack:** React 18, Vite, TypeScript, Ant Design v5, Tailwind CSS, Redux Toolkit + RTK Query, React Router v6, Recharts, socket.io-client, dayjs and TipTap.

---

## Setup

Requirements: Node 18+ and npm 9+.

```bash
npm install
cp .env.example .env      # then edit the two URLs
npm run dev               # http://localhost:5173
```

### Environment variables

| Variable | Example | Used for |
|---|---|---|
| `VITE_API_BASE_URL` | `http://10.10.26.164:5002/api/v1` | Every REST call |
| `VITE_SERVER_URL` | `http://10.10.26.164:5002` | Files (`${SERVER_URL}/files/...`) and the socket.io connection |

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server with HMR |
| `npm run build` | Type-checks (`tsc -b`) and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | Runs the type check only |
| `npm run format` | Formats `src/` with Prettier |

### Deploying

`dist/` is a static single-page app. Configure the host to fall back to `index.html` for unknown paths so that deep links like `/trips?user=…` work. With nginx, that's `try_files $uri /index.html;`.

---

## Project structure

```
src/
├── api/                 # RTK Query: one file per resource
│   ├── baseApi.ts       # createApi, auth headers, 401 → logout, envelope helpers
│   ├── types.ts         # TS interfaces matching the backend contract
│   ├── authApi.ts  dashboardApi.ts  usersApi.ts  tripsApi.ts  eventsApi.ts
│   ├── dealsApi.ts  plansApi.ts  subscriptionsApi.ts  notificationsApi.ts
│   └── adminsApi.ts  legalApi.ts
├── app/navigation.ts    # lets non-React code navigate through the router
├── components/          # Shared UI: DataView (table ↔ mobile cards), ConfirmModal,
│                        # StatusBadge, UserCell, StatCard, EmptyState, RichTextEditor…
├── config/env.ts        # Reads the VITE_* variables
├── hooks/               # useUrlState (list state in the URL), useDebounce,
│                        # useAdminSocket, useLogout, useIsMobile
├── layouts/             # AdminLayout, Sidebar, Topbar, NotificationBell, AuthLayout
├── pages/               # One folder per section (auth, dashboard, users, trips…)
├── routes/              # AppRouter, route guards, nav config
├── socket/socket.ts     # socket.io-client singleton
├── store/               # configureStore, auth + notification slices, typed hooks
├── theme/               # antd ConfigProvider theme + design tokens
├── utils/               # fileUrl, formatters, CSV export, error mapping
├── index.css            # CSS variables, Tailwind layers, antd overrides
└── main.tsx             # Providers: Redux → StyleProvider → ConfigProvider → antd App
```

---

## How it works

### API layer
- `baseApi` uses `fetchBaseQuery` with `prepareHeaders`, which adds `Authorization: Bearer <token>` from the `auth` slice. An endpoint can set its own header instead. The reset-password endpoint does this to send the raw reset token without "Bearer".
- `baseQueryWithLogout` handles a `401` on any non-auth endpoint. It dispatches `logout()`, disconnects the socket, resets the API state and redirects to `/login`.
- Each endpoint calls `transformResponse` to unwrap the envelope: lists return `{ data, pagination }` and single items return `data`. Each also calls `transformErrorResponse`, which normalises errors to `{ message, errorMessages }`. Forms pass that to `applyFormErrors(form, err)`, which maps `errorMessages[].path` onto fields.
- Tags: `Overview`, `User`, `Trip`, `Event`, `Deal`, `Plan`, `Subscription`, `Notification`, `Broadcast`, `Admin`, `Profile`, `Legal`. Every mutation that changes counts also invalidates `Overview`, so the dashboard stays in sync.
- Optimistic updates use `onQueryStarted` with `updateQueryData` for the user suspend/activate action and the plan active/inactive toggle. Both roll back on failure.
- Deals and the admin profile send `FormData`. The profile sends the text fields as a `data` JSON string.

### State in the URL
`useUrlState` and `useUrlSearch` keep `page`, `limit`, `searchTerm` (debounced 400 ms) and every filter in the query string. Open drawers are stored there too, for example `/trips?view=<id>` and `/payments?view=<id>`. This means:
- `/trips?user=<id>` and `/events?author=<id>` show a removable "Owner" or "Host" chip.
- The back button restores the previous filters and page.
- Notification clicks deep-link straight to a trip drawer, an event drawer or a payment drawer.

### Real-time notifications
After login, `AdminLayout` fetches `GET /admin/profile`, which gives the admin `_id`. `useAdminSocket` then listens on `get-notification::<adminId>`. Each event:
1. shows an antd `notification.open()`, which links to the related item when clicked
2. increments `notification.unreadCount`
3. invalidates the `Notification` and `Overview` tags

Logging out disconnects the socket.

### Auth and roles
- The login page accepts only `ADMIN` and `SUPER_ADMIN`. Any other role sees "This account has no admin access", and the token is not stored.
- The `auth` slice (`token`, `role`, `user`) is saved to `localStorage` under `seluna.auth`.
- The **Admins** nav item and the `/admins` route are available only to `SUPER_ADMIN`.
- The forgot-password flow goes Email → OTP → New password → Login:
  - The OTP screen has 4 digit boxes, supports paste, shows a 3-minute countdown, and has a resend button that calls `forget-password` again.
  - The OTP is sent to the API as a number (`oneTimeCode: number`).

### Theming
- antd is themed through `ConfigProvider` with `theme.darkAlgorithm`, the global tokens and per-component tokens (see `src/theme/antdTheme.ts`).
- Tailwind runs with `preflight: false`, so it doesn't reset antd's styles. `StyleProvider hashPriority="high"` keeps antd's specificity predictable next to Tailwind.
- The design tokens are defined once as CSS variables in `index.css` and mapped into `tailwind.config.js`. Tailwind classes like `bg-surface-2`, `text-muted` and `border-border` use the same tokens.
- Primary buttons use the bronze `--primary-gradient` with dark `--on-primary` text.

### Charts
Recharts, using the Seluna chart palette.
- Revenue and new subscriptions are drawn as two stacked charts that share the month axis, not as one dual-axis chart. Each chart has its own y-axis, so neither scale distorts the other.
- Trips vs Events uses bronze (solid) and blue (dashed) lines with a legend. The series stay distinguishable without relying on colour alone.

### Responsive behaviour
- At 1024 px and wider, the sidebar is full width (260 px).
- From 768 px to 1023 px, the sidebar collapses to icons.
- Below 768 px, the sidebar becomes a drawer, and lists switch from tables to card lists (see `components/DataView.tsx`).

---

## Pages

| Route | Page |
|---|---|
| `/login`, `/forgot-password`, `/verify-otp`, `/reset-password` | Auth |
| `/` | Dashboard: KPIs, revenue, user growth, plan mix, trips vs events, recent users and payments |
| `/users`, `/users/:id` | Users list (search, status, email and identity filters, suspend/activate, approve/revoke identity) and user details with an Identity verification card |
| `/verifications` | Identity review queue (Veriff, women-only 18+): Needs review / In progress / Declined / Verified, approve or decline |
| `/trips` | Trips: table/grid toggle, filters, details drawer, permanent delete with reason |
| `/events` | Events: filters, details drawer with a paginated Members tab, delete with reason |
| `/subscribers` | Active subscribers: change plan, cancel (immediately or at period end) |
| `/payments` | All payments: revenue summary, Export CSV of the current page |
| `/plans` | Pricing cards: create/edit with a dynamic features list, active toggle, delete |
| `/deals` | Deal cards: create/edit with image upload, coupon copy, delete |
| `/notifications/send` | Compose a push with a live phone preview, audience targeting and sent history |
| `/notifications` | The admin's own inbox |
| `/admins` | Admin accounts (super admin only) |
| `/settings/legal` | Terms, Privacy, Community Guidelines and Support info in a TipTap rich-text editor |
| `/settings/faq` | FAQs shown in the app and on the public support page (add, edit, delete) |

### Public pages (no login)

For the App Store and Google Play listings. They work for everyone, signed in or not.

| Route | Content | Store field |
|---|---|---|
| `/terms` | Terms & Conditions from Legal pages (falls back to a built-in default while empty) | Terms of use / EULA link |
| `/privacy` | Privacy Policy from Legal pages (built-in default while empty) | Privacy Policy URL (both stores) |
| `/support` | Contact, FAQs, Support info, and account deletion steps (`/support#delete-account`) | Support URL (Apple), account deletion URL (Google Play) |

The support email comes from the backend's `EMAIL_SUPPORT` (via `GET /faq`), or `VITE_SUPPORT_EMAIL` as a fallback.
| `/profile` | Profile (name, contact, photo) and Change password (`?tab=password`) |
