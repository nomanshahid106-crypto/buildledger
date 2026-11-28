# BuildLedger — Building Material Business App

A mobile app for a building material shop owner to manage **clients, their multiple projects, and project-wise payments** — so you always know how much has been received for each project and how much is still outstanding. No more manual registers or spreadsheets.

Built with **React Native (Expo 52) + TypeScript**. Works on **Android and iOS**. Data is stored on-device with AsyncStorage (offline-first, no account needed).

## Features

### Client Management
- Add, edit, delete clients (name, phone, address, notes) — with delete confirmation
- Search clients by name, phone or address
- Full client history: all projects + all payments, client-wise totals

### Project Management
- Multiple projects per client (name, location, description, total agreed amount)
- Project-wise financial tracking, separate for every project
- Filter projects: All / Fully Paid / Partially Paid / Pending

### Payment Management
- Record payments per project: amount, date, method (Cash, Bank Transfer, Cheque, Online, Other), notes
- Multiple payments per project, complete payment history
- Edit or delete any payment with confirmation

### Tracking & Reports
- Automatic totals: received, remaining/outstanding, % paid per project
- Status auto-calculated: Fully Paid / Partially Paid / Pending
- Reports for **Today / Last 7 Days / This Month / All Time**, by payment method (chart), project-wise summaries and client-wise totals

### Dashboard
- Total clients, active projects, total project value, total received, total outstanding balance
- Recent payment transactions and projects needing attention

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android/iOS), or press `a` / `i` for an emulator.

Type-check: `npm run typecheck`

## Data model

- **Client** → has many **Projects**
- **Project** → belongs to one client, has a total agreed amount, has many **Payments**
- **Payment** → belongs to one project (amount, date, method, notes)

Received / remaining / status are always calculated from payments — never typed manually — so the numbers cannot drift.

## Notes
- Demo data (2 clients, 3 projects, 4 payments) is loaded on first launch so the dashboard is not empty; delete it and add your real clients.
- Currency is shown as Rs (PKR-style formatting), matching a Pakistani building-material business.
