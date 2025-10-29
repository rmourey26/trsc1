import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);

const BACKUP_DIR = process.env.BACKUP_DIR || './backups';
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('ERROR: DATABASE_URL environment variable is not set');
  process.exit(1);
}

async function createBackupDirectory() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    console.log(`Created backup directory: ${BACKUP_DIR}`);
  }
}

async function createBackup() {
  try {
    await createBackupDirectory();

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(BACKUP_DIR, `saverflow-backup-${timestamp}.sql`);

    console.log('Starting database backup...');
    console.log(`Backup file: ${backupFile}`);

    const { stdout, stderr } = await execAsync(
      `pg_dump "${DATABASE_URL}" > "${backupFile}"`
    );

    if (stderr && !stderr.includes('pg_dump')) {
      console.error('Backup warnings:', stderr);
    }

    const stats = fs.statSync(backupFile);
    const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);

    console.log(`✅ Backup completed successfully!`);
    console.log(`   File: ${backupFile}`);
    console.log(`   Size: ${fileSizeMB} MB`);

    await cleanupOldBackups();

    return backupFile;
  } catch (error) {
    console.error('❌ Backup failed:', error);
    throw error;
  }
}

async function cleanupOldBackups() {
  const MAX_BACKUPS = parseInt(process.env.MAX_BACKUPS || '30');

  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('saverflow-backup-') && f.endsWith('.sql'))
      .map(f => ({
        name: f,
        path: path.join(BACKUP_DIR, f),
        time: fs.statSync(path.join(BACKUP_DIR, f)).mtime.getTime()
      }))
      .sort((a, b) => b.time - a.time);

    if (files.length > MAX_BACKUPS) {
      const filesToDelete = files.slice(MAX_BACKUPS);
      console.log(`Cleaning up ${filesToDelete.length} old backup(s)...`);

      for (const file of filesToDelete) {
        fs.unlinkSync(file.path);
        console.log(`   Deleted: ${file.name}`);
      }
    }
  } catch (error) {
    console.error('Warning: Cleanup failed:', error);
  }
}

async function listBackups() {
  try {
    if (!fs.existsSync(BACKUP_DIR)) {
      console.log('No backups found (backup directory does not exist)');
      return;
    }

    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('saverflow-backup-') && f.endsWith('.sql'))
      .map(f => {
        const stats = fs.statSync(path.join(BACKUP_DIR, f));
        return {
          name: f,
          size: (stats.size / (1024 * 1024)).toFixed(2),
          date: stats.mtime.toISOString()
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (files.length === 0) {
      console.log('No backups found');
      return;
    }

    console.log('\nAvailable backups:');
    console.log('─'.repeat(80));
    files.forEach(f => {
      console.log(`${f.name.padEnd(50)} ${f.size.padStart(8)} MB  ${f.date}`);
    });
    console.log('─'.repeat(80));
    console.log(`Total: ${files.length} backup(s)\n`);
  } catch (error) {
    console.error('Failed to list backups:', error);
  }
}

async function restoreBackup(backupFile: string) {
  try {
    if (!fs.existsSync(backupFile)) {
      console.error(`ERROR: Backup file not found: ${backupFile}`);
      process.exit(1);
    }

    console.log('⚠️  WARNING: This will overwrite your current database!');
    console.log(`Restoring from: ${backupFile}`);
    console.log('\nPress Ctrl+C to cancel, or wait 5 seconds to continue...');

    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log('Starting restore...');

    const { stdout, stderr } = await execAsync(
      `psql "${DATABASE_URL}" < "${backupFile}"`
    );

    if (stderr && !stderr.includes('psql')) {
      console.error('Restore warnings:', stderr);
    }

    console.log('✅ Database restored successfully!');
  } catch (error) {
    console.error('❌ Restore failed:', error);
    throw error;
  }
}

const command = process.argv[2];
const arg = process.argv[3];

switch (command) {
  case 'create':
    createBackup()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
    break;

  case 'list':
    listBackups()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
    break;

  case 'restore':
    if (!arg) {
      console.error('ERROR: Please specify a backup file to restore');
      console.error('Usage: npm run db:restore <backup-file>');
      process.exit(1);
    }
    restoreBackup(arg)
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
    break;

  default:
    console.log('SaverFlow Database Backup Tool');
    console.log('\nUsage:');
    console.log('  npm run db:backup         - Create a new backup');
    console.log('  npm run db:backup-list    - List all backups');
    console.log('  npm run db:restore <file> - Restore from backup');
    console.log('\nEnvironment Variables:');
    console.log('  BACKUP_DIR    - Backup directory (default: ./backups)');
    console.log('  MAX_BACKUPS   - Maximum backups to keep (default: 30)');
    console.log('  DATABASE_URL  - PostgreSQL connection string (required)');
    process.exit(0);
}
