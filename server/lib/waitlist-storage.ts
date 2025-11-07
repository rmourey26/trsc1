import { storage } from '../storage';
import { logger } from './logger';
import fs from 'fs';
import path from 'path';
import type { WaitlistEntry } from '@shared/schema';

/**
 * Waitlist Storage Adapter with fallback chain
 * Primary: Database (PostgreSQL in production, MemStorage in dev)
 * Fallback: CSV file with daily rotation
 */
export class WaitlistStorageAdapter {
  private csvDir = '/tmp';
  
  /**
   * Get today's CSV filename
   */
  private getTodaysCsvFilename(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `waitlist_${year}${month}${day}.csv`;
  }

  /**
   * Get full CSV file path
   */
  private getCsvFilePath(): string {
    return path.join(this.csvDir, this.getTodaysCsvFilename());
  }

  /**
   * Initialize CSV file with headers if it doesn't exist
   */
  private initializeCsvFile(): void {
    const filePath = this.getCsvFilePath();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, 'id,email,name,createdAt\n', 'utf8');
      logger.info(`[Waitlist CSV] Created new CSV file: ${filePath}`);
    }
  }

  /**
   * Write entry to CSV file (fallback storage)
   */
  private async writeToCsv(email: string, name?: string): Promise<void> {
    try {
      this.initializeCsvFile();
      const filePath = this.getCsvFilePath();
      
      // Generate a simple ID based on timestamp
      const id = Date.now();
      const createdAt = new Date().toISOString();
      const csvLine = `${id},"${email}","${name || ''}","${createdAt}"\n`;
      
      fs.appendFileSync(filePath, csvLine, 'utf8');
      logger.info(`[Waitlist CSV] Wrote entry to CSV: ${email}`);
    } catch (error) {
      logger.error(`[Waitlist CSV] Failed to write to CSV: ${error}`);
      throw error;
    }
  }

  /**
   * Check if email exists in CSV file
   */
  private async checkCsvForDuplicate(email: string): Promise<boolean> {
    try {
      const filePath = this.getCsvFilePath();
      if (!fs.existsSync(filePath)) {
        return false;
      }

      const content = fs.readFileSync(filePath, 'utf8');
      const normalizedEmail = email.toLowerCase().trim();
      
      // Simple check: see if the email appears in the CSV
      // More robust: parse CSV properly, but this works for the fallback
      return content.toLowerCase().includes(`"${normalizedEmail}"`);
    } catch (error) {
      logger.error(`[Waitlist CSV] Failed to check CSV for duplicate: ${error}`);
      return false;
    }
  }

  /**
   * Add waitlist entry with fallback chain
   * 1. Try database storage (PostgreSQL/MemStorage)
   * 2. Fallback to CSV if database fails
   */
  async addEntry(email: string, name?: string): Promise<WaitlistEntry> {
    const normalizedEmail = email.toLowerCase().trim();

    // Step 1: Check for duplicate in database
    try {
      const existingEntry = await storage.getWaitlistEntryByEmail(normalizedEmail);
      if (existingEntry) {
        logger.info(`[Waitlist] Duplicate email detected: ${normalizedEmail}`);
        throw new Error('DUPLICATE_EMAIL');
      }
    } catch (error) {
      if ((error as Error).message === 'DUPLICATE_EMAIL') {
        throw error;
      }
      logger.warn(`[Waitlist] Failed to check for duplicate in database: ${error}`);
    }

    // Step 2: Try to add to database storage
    try {
      const entry = await storage.addWaitlistEntry(normalizedEmail, name);
      logger.info(`[Waitlist] Successfully added to database: ${normalizedEmail}`);
      return entry;
    } catch (error) {
      logger.error(`[Waitlist] Database storage failed: ${error}`);
      
      // Step 3: Fallback to CSV storage
      logger.info(`[Waitlist] Falling back to CSV storage for: ${normalizedEmail}`);
      
      // Check CSV for duplicates
      const existsInCsv = await this.checkCsvForDuplicate(normalizedEmail);
      if (existsInCsv) {
        logger.info(`[Waitlist] Duplicate email in CSV: ${normalizedEmail}`);
        throw new Error('DUPLICATE_EMAIL');
      }

      // Write to CSV
      await this.writeToCsv(normalizedEmail, name);
      
      // Return a mock entry
      return {
        id: Date.now(),
        email: normalizedEmail,
        name: name || null,
        createdAt: new Date(),
      };
    }
  }

  /**
   * Check if email already exists
   */
  async isDuplicate(email: string): Promise<boolean> {
    const normalizedEmail = email.toLowerCase().trim();

    // Check database first
    try {
      const existingEntry = await storage.getWaitlistEntryByEmail(normalizedEmail);
      if (existingEntry) {
        return true;
      }
    } catch (error) {
      logger.warn(`[Waitlist] Failed to check database for duplicate: ${error}`);
    }

    // Check CSV fallback
    try {
      return await this.checkCsvForDuplicate(normalizedEmail);
    } catch (error) {
      logger.error(`[Waitlist] Failed to check CSV for duplicate: ${error}`);
      return false;
    }
  }
}

// Export singleton instance
export const waitlistStorage = new WaitlistStorageAdapter();
