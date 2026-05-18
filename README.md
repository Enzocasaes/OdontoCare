# OdontoCare

Sistema web de gerenciamento e agendamento para consultório odontológico.

## Deploy

- Backend: Fly.io
- Frontend: Vercel
- Banco: PostgreSQL gerenciado no Fly ou serviço externo compatível

### Variáveis de ambiente

- Backend: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `CORS_ORIGIN`
- Frontend: `VITE_API_URL` apontando para a API do Fly

### Exemplo

- `CORS_ORIGIN=https://seu-frontend.vercel.app`
- `VITE_API_URL=https://sua-api.fly.dev/api`