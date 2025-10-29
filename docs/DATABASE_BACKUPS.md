# Database Backup System

SaverFlow uses a comprehensive backup system to protect user data and ensure business continuity.

## Quick Start

```bash
# Create a backup
tsx scripts/backup-database.ts create

# List all backups
tsx scripts/backup-database.ts list

# Restore from backup
tsx scripts/backup-database.ts restore backups/saverflow-backup-2025-10-29T12-00-00-000Z.sql
```

## Overview

The backup system provides:
- ✅ Manual backup creation on-demand
- ✅ 30-day backup retention (configurable via MAX_BACKUPS)
- ✅ Easy restoration process
- ✅ List and manage backups
- ⚠️ **Note:** Backups are stored as **unencrypted SQL dumps**
- ⚠️ **Note:** Automated daily backups require external scheduling (cron, GitHub Actions, etc.)
- ⚠️ **Note:** Point-in-time recovery requires Neon Pro plan or external backup service

## Backup Methods

### 1. Manual Backups (Immediate)

Create a backup immediately:

```bash
tsx scripts/backup-database.ts create
```

This creates a timestamped SQL dump in the `backups/` directory.

### 2. Automated Daily Backups (Production)

For production deployment, set up automated backups using one of these methods:

#### Option A: Replit Scheduled Tasks (Recommended)

1. Go to your Repl's "Secrets" tab
2. Add these environment variables:
   - `BACKUP_ENABLED=true`
   - `BACKUP_SCHEDULE=0 2 * * *` (2 AM daily)

3. Create a `.replit` scheduled task:
```toml
[[workflows]]
name = "Daily Backup"
schedule = "0 2 * * *"
command = "npm run db:backup"
```

#### Option B: External Cron Service

Use a service like:
- **GitHub Actions** - Free, reliable
- **Render Cron Jobs** - Built-in platform support
- **EasyCron** - Dedicated cron service

Example GitHub Actions workflow:

```yaml
# .github/workflows/daily-backup.yml
name: Daily Database Backup

on:
  schedule:
    - cron: '0 2 * * *'  # 2 AM UTC daily

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm install
      - run: npm run db:backup
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
      - uses: actions/upload-artifact@v3
        with:
          name: database-backup
          path: backups/*.sql
          retention-days: 30
```

#### Option C: Neon Native Backups (Easiest)

Neon (your PostgreSQL provider) offers automatic point-in-time recovery:

1. Go to [Neon Console](https://console.neon.tech)
2. Select your project
3. Navigate to "Backups" tab
4. Enable "Automatic Backups"
5. Set retention period (7-30 days recommended)

**Pros:**
- Zero setup required
- Point-in-time recovery to any second
- No storage management needed
- Fastest restoration

**Cons:**
- Requires Neon Pro plan ($19/month)
- Backups stored only on Neon infrastructure

### 3. Off-Site Backup Storage (Enterprise)

For maximum security, store backups off-site:

#### Using AWS S3

```bash
# Install AWS CLI
npm install -g aws-cli

# Configure AWS credentials
aws configure

# Modify backup script to upload to S3
aws s3 cp backups/ s3://your-bucket/saverflow-backups/ --recursive
```

#### Using Google Cloud Storage

```bash
# Install gcloud CLI
npm install -g @google-cloud/storage

# Upload backups
gsutil cp backups/*.sql gs://your-bucket/saverflow-backups/
```

## Configuration

Set these environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `BACKUP_DIR` | `./backups` | Directory to store backups |
| `MAX_BACKUPS` | `30` | Number of backups to retain |
| `DATABASE_URL` | *required* | PostgreSQL connection string |

## Restoration

### Restore from Local Backup

```bash
# List available backups
npm run db:backup-list

# Restore (with 5-second confirmation delay)
npm run db:restore backups/saverflow-backup-2025-10-29T12-00-00-000Z.sql
```

⚠️ **Warning:** Restoration overwrites your current database. Always verify the backup file before restoring.

### Restore from Neon Point-in-Time Recovery

1. Go to [Neon Console](https://console.neon.tech)
2. Select your project
3. Click "Backups" → "Restore"
4. Select date and time to restore to
5. Choose restore target:
   - **New branch** (safer, recommended)
   - **Overwrite current database**

## Backup Security

### Encryption at Rest

Backups contain sensitive financial data. Secure them properly:

1. **Encrypt backup files:**

```bash
# Encrypt backup
openssl enc -aes-256-cbc -salt -in backup.sql -out backup.sql.enc -k YOUR_PASSWORD

# Decrypt backup
openssl enc -d -aes-256-cbc -in backup.sql.enc -out backup.sql -k YOUR_PASSWORD
```

2. **Store encryption key securely:**
   - Use a password manager (1Password, LastPass)
   - Never commit to Git
   - Keep separate from backup files

### Access Control

- Restrict backup directory permissions: `chmod 700 backups/`
- Limit database credentials to backup service accounts only
- Use read-only database replicas for backups when possible

## Testing Backups

Regular testing ensures backups are restorable:

```bash
# Monthly backup test procedure
1. Create test database: createdb saverflow_test
2. Restore latest backup: psql saverflow_test < backups/latest.sql
3. Verify data integrity: npm run test:db-integrity
4. Delete test database: dropdb saverflow_test
```

## Backup Monitoring

Monitor backup health:

1. **Check backup age:**
```bash
# Get last backup timestamp
ls -lt backups/ | head -n 2
```

2. **Set up alerts:**
   - Email notification if no backup in 48 hours
   - Slack/Discord webhook on backup failures
   - Disk space alerts (backups require ~100MB each)

3. **Verify backup integrity:**
```bash
# Test backup file is valid SQL
pg_restore --list backups/latest.sql > /dev/null 2>&1 && echo "✅ Valid" || echo "❌ Corrupt"
```

## Disaster Recovery Procedure

In case of data loss:

1. **Stop the application immediately** to prevent further data corruption
2. **Assess the damage** - What data was lost? When did it occur?
3. **Select recovery point** - Latest backup or point-in-time?
4. **Create a copy of current database** (even if corrupted) for forensics
5. **Restore from backup:**
   ```bash
   npm run db:restore backups/saverflow-backup-TIMESTAMP.sql
   ```
6. **Verify restoration:**
   - Check user count: `SELECT COUNT(*) FROM users;`
   - Check latest transaction: `SELECT MAX(date) FROM transactions;`
   - Check data integrity: `npm run test:db-integrity`
7. **Resume application**
8. **Post-mortem:** Document what happened and how to prevent it

## Backup Best Practices

1. **3-2-1 Rule:**
   - Keep **3** copies of data
   - Store on **2** different media types
   - Keep **1** copy off-site

2. **Automate everything:**
   - Daily backups (automated)
   - Monthly restoration tests (automated)
   - Weekly backup verification (automated)

3. **Monitor continuously:**
   - Alert if backup older than 24 hours
   - Alert on backup failures
   - Alert on low disk space

4. **Document procedures:**
   - Keep restoration steps updated
   - Test with team members
   - Include in oncall runbook

## Troubleshooting

### "pg_dump: command not found"

Install PostgreSQL client tools:

```bash
# Check if pg_dump exists
which pg_dump

# If not found, PostgreSQL tools are needed but cannot be installed in Replit
# Use Neon's native backup system instead
```

### "Permission denied"

Check backup directory permissions:

```bash
chmod 755 backups/
chmod 644 backups/*.sql
```

### "Disk full"

Remove old backups manually:

```bash
# Delete backups older than 30 days
find backups/ -name "*.sql" -mtime +30 -delete
```

### "Backup file corrupted"

Verify backup integrity:

```bash
# Check file is valid SQL
head -n 10 backups/backup.sql

# Should see: "-- PostgreSQL database dump"
```

## Support

For backup-related issues:

1. Check this documentation first
2. Review backup script logs
3. Contact your database administrator
4. Open issue on GitHub (for script bugs)

## References

- [PostgreSQL Backup Documentation](https://www.postgresql.org/docs/current/backup.html)
- [Neon Backup Guide](https://neon.tech/docs/introduction/backups)
- [pg_dump Manual](https://www.postgresql.org/docs/current/app-pgdump.html)
- [Database Backup Best Practices](https://www.postgresql.org/docs/current/backup-dump.html)
