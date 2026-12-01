# Akira Cozer: Production Deployment Guide

## Architecture
- **Web**: Next.js App Router on Vercel (`Edge / Node.js Serverless`)
- **Database**: Managed PostgreSQL (Neon / Supabase / AWS RDS)
- **Object Storage**: Cloudflare R2 (S3-compatible API for private patterns & media)

## Environment Variables
```env
DATABASE_URL="postgresql://user:pass@host:5432/akiracozer?sslmode=require"
BETTER_AUTH_SECRET="32_character_random_hex_secret_key"
BETTER_AUTH_URL="https://akiracozer.com"
NEXT_PUBLIC_APP_URL="https://akiracozer.com"
STORAGE_DRIVER="r2"
STORAGE_PROVIDER="r2"
STORAGE_BUCKET_NAME="akiracozer-private"
STORAGE_REGION="auto"
STORAGE_ACCESS_KEY_ID="r2_access_key"
STORAGE_SECRET_ACCESS_KEY="r2_secret_key"
STORAGE_PUBLIC_DOMAIN="https://media.akiracozer.com"
FIRST_ADMIN_EMAIL="admin@akiracozer.com"
FIRST_ADMIN_PASSWORD="SecureAdminPassword2026!"
```

## Slide Management & Media Uploads
- On the live site, upload hero slides through `/admin/slides`.
- When `STORAGE_DRIVER=r2`, uploaded media files and responsive variants are sent directly to Cloudflare R2; otherwise, local disk storage (`/public/uploads/`) is used.

## Migration & Bootstrapping
> **CRITICAL PRODUCTION GUARD**: Production requires a managed hosted PostgreSQL instance (Neon, Supabase, AWS RDS, etc.). The command `prisma db push --accept-data-loss` MUST NEVER run on production. Always execute `prisma migrate deploy` to safely apply tracked migrations without risk of data loss.

```bash
# 1. Apply schema migrations safely on production
npx prisma migrate deploy

# 2. Bootstrap initial admin account (role: ADMIN)
npm run prisma:seed
```

## Backup & Recovery
```bash
# Automated snapshot backup & restore
pg_dump -Fc "$DATABASE_URL" -f backup_$(date +%Y%m%d).dump
pg_restore --clean --no-acl --no-owner -d "$DATABASE_URL" backup_target.dump
```
