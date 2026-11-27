# AI Menor Backend (Local Development)

Express.js + TypeScript + `pg` (native PostgreSQL SQL) backend connected to Aiven PostgreSQL.

## Local Setup

1. Copy `.env.example` to `.env` inside `backend/` and configure:
   - `DATABASE_URL` with your regenerated Aiven PostgreSQL URI
   - `DATABASE_CA_PATH` (or `DATABASE_CA_CERT`) with your Aiven Project CA certificate
   - `JWT_SECRET` (32+ random characters)
   - `FRONTEND_URL=http://localhost:3000`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run SQL migrations & repeatable demo seed:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Start development server (`http://localhost:5001`):
   ```bash
   npm run dev
   ```

## Local Development Demo Credentials

All login IDs and passwords are **case-sensitive**.

### Student Accounts (10)
| Login ID | Password | Profile Type |
|---|---|---|
| `abc1` | `abc@1` | High-performing |
| `abc2` | `abc@2` | Requires academic support (At Risk) |
| `abc3` | `abc@3` | Improving |
| `abc4` | `abc@4` | High-performing |
| `abc5` | `abc@5` | Consistent average |
| `abc6` | `abc@6` | Declining |
| `abc7` | `abc@7` | Improving |
| `abc8` | `abc@8` | Requires academic support (At Risk) |
| `abc9` | `abc@9` | Consistent average |
| `abc10` | `abc@10` | High-performing |

### Mentor Account (1)
- Login ID: `sanskar1`
- Password: `sanskar@1`

### Admin Account (1)
- Login ID: `nitish1`
- Password: `nitish@1`
