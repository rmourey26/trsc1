export interface QueuedMutation {
  id: string;
  url: string;
  method: string;
  data: any;
  timestamp: number;
  retries: number;
}

const QUEUE_KEY = "mutation-queue";
const MAX_RETRIES = 3;

export class OfflineQueue {
  private static instance: OfflineQueue;
  private queue: QueuedMutation[] = [];
  private processing = false;

  private constructor() {
    this.loadQueue();
    this.setupOnlineListener();
  }

  static getInstance(): OfflineQueue {
    if (!OfflineQueue.instance) {
      OfflineQueue.instance = new OfflineQueue();
    }
    return OfflineQueue.instance;
  }

  private loadQueue() {
    try {
      const stored = localStorage.getItem(QUEUE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (error) {
      console.error("Error loading offline queue:", error);
      this.queue = [];
    }
  }

  private saveQueue() {
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error("Error saving offline queue:", error);
    }
  }

  private setupOnlineListener() {
    window.addEventListener("online", () => {
      console.log("[Offline Queue] Device back online, processing queue...");
      this.processQueue();
    });
  }

  async enqueue(url: string, method: string, data: any): Promise<void> {
    const mutation: QueuedMutation = {
      id: `${Date.now()}-${Math.random()}`,
      url,
      method,
      data,
      timestamp: Date.now(),
      retries: 0,
    };

    this.queue.push(mutation);
    this.saveQueue();

    console.log(`[Offline Queue] Queued mutation: ${method} ${url}`);

    if (navigator.onLine) {
      await this.processQueue();
    }
  }

  async processQueue(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;
    console.log(`[Offline Queue] Processing ${this.queue.length} queued mutations...`);

    const processedIds: string[] = [];

    for (const mutation of [...this.queue]) {
      try {
        const response = await fetch(mutation.url, {
          method: mutation.method,
          headers: {
            "Content-Type": "application/json",
          },
          body: mutation.data ? JSON.stringify(mutation.data) : undefined,
          credentials: "include",
        });

        if (response.ok) {
          console.log(`[Offline Queue] Successfully processed: ${mutation.method} ${mutation.url}`);
          processedIds.push(mutation.id);
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (error) {
        console.error(`[Offline Queue] Error processing mutation:`, error);
        
        mutation.retries++;
        
        if (mutation.retries >= MAX_RETRIES) {
          console.error(`[Offline Queue] Max retries reached, removing: ${mutation.method} ${mutation.url}`);
          processedIds.push(mutation.id);
        }
      }
    }

    this.queue = this.queue.filter(m => !processedIds.includes(m.id));
    this.saveQueue();

    this.processing = false;

    if (this.queue.length > 0) {
      console.log(`[Offline Queue] ${this.queue.length} mutations still pending`);
    } else {
      console.log("[Offline Queue] All mutations processed successfully");
    }
  }

  getQueueLength(): number {
    return this.queue.length;
  }

  clearQueue(): void {
    this.queue = [];
    this.saveQueue();
    console.log("[Offline Queue] Queue cleared");
  }
}

export const offlineQueue = OfflineQueue.getInstance();
