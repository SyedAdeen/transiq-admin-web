# Transiq Admin Web

Transiq Admin Web is the internal operations panel for managing logistics workflows across drivers, vehicles, and e-bilty records.

The product is built for dispatch and admin teams who need to:

- manage driver records and detailed profile information
- maintain vehicle records and driver assignment data
- create and review bilty records with transport, financial, and timeline details
- track bilty status from creation through delivery
- open public bilty PDF links from QR-based flows

## Product Modules

### Authentication

- login and registration flows
- authenticated admin workspace
- change password support from the app shell

### Dashboard

- operational overview cards
- recent bilty visibility
- active and in-transit shipment tracking
- status distribution summaries

### Drivers

- create driver records
- capture identity, contact, emergency, and license details
- validate structured driver data with React Hook Form and Zod

### Vehicles

- create and manage fleet entries
- associate vehicles with drivers where applicable

### Bilty

- create bilty records with shipment, sender/receiver, goods, financial, and timeline sections
- view detailed bilty records inside the admin panel
- filter bilty list records by status from the UI
- expose a public bilty URL for PDF viewing

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- React Query
- React Hook Form
- Zod
- Axios
- Zustand
- Tailwind CSS 4

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Environment Variables

Create a local environment file such as `.env.local` and configure:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-api-base-url
NEXT_PUBLIC_BILTY_COMPANY_NAME=Transiq
```

### Notes

- `NEXT_PUBLIC_API_BASE_URL` is used by the frontend API client.
- `NEXT_PUBLIC_BILTY_COMPANY_NAME` controls the company name shown in bilty forms and views.

## Main Routes

### Auth

- `/login`
- `/register`

### Admin Workspace

- `/dashboard`
- `/drivers`
- `/drivers/new`
- `/drivers/[id]/details`
- `/vehicles`
- `/vehicles/new`
- `/bilty`
- `/bilty/new`
- `/bilty/[id]/details`

### Public Bilty Route

- `/bilty/[id]`

This public route is intended for QR-driven access and is used to open the bilty PDF view outside the protected admin workflow.

## Project Structure

```text
src/
  app/                 Next.js routes and layouts
  components/          shared UI, layout, feedback, and form components
  features/            domain modules such as auth, drivers, vehicles, bilty, dashboard
  hooks/               reusable client hooks
  lib/                 axios client, constants, utilities
  types/               shared API typing helpers
```

## Development Notes

- Forms follow the existing design system and should be extended instead of redesigned.
- Validation is handled on the frontend with Zod and React Hook Form.
- Server communication is handled through Axios and React Query.
- The bilty public route and the admin bilty details route serve different use cases and should stay separate.

## Deployment

The app can be deployed to Vercel or any environment that supports Next.js 16.

Make sure the deployed environment includes the required public environment variables so bilty PDF links and API-backed pages work correctly.
