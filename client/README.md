
# Stacks — Library Management Frontend

React and Vite frontend for the existing NestJS library management backend.

## Requirements

- Node.js 20 or later
- npm
- Existing NestJS API
- PostgreSQL backend configured through the existing API

## Installation

From the repository root:

```bash
cd client
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the API URL inside `.env`:

```env
VITE_API_BASE_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:5173

## Production build

```bash
npm run build
```

The generated production files will be placed in:

```text
client/dist/
```

## Architecture

### Authentication

Authentication uses:

- POST /auth/register
- POST /auth/login

The JWT is stored using:

```text
access_token
```

Registration does not automatically authenticate the user.

Logout removes only the authentication token.

### Reading list

Reading-list functionality is managed exclusively through:

```text
src/context/ReadingListContext.jsx
```

Guest reading-list data is stored using:

```text
readingList
```

Reading-list functionality does not create or cancel borrowing requests.

### Space booking

Space booking currently provides:

- Space selection
- Date validation
- Start and end time validation
- Local confirmation preview

No booking information is permanently saved.

### Future development

Future milestones can introduce:

- Backend borrowing functionality
- Account-level reading-list synchronization
- LibrarySpace and SpaceBooking Prisma models
- Backend availability validation
- Prevention of overlapping reservations
- JWT-protected booking endpoints
