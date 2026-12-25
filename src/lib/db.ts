import fs from "fs";
import path from "path";
import { INITIAL_DB, type DatabaseSchema } from "./seed";
import type {
  Booking,
  ChatSession,
  ConsultationRecord,
  Lawyer,
  PaginationMeta,
  PaymentRecord,
  User,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

let writeLock: Promise<void> = Promise.resolve();

export interface IndexedDb {
  raw: DatabaseSchema;
  usersById: Map<string, User>;
  usersByAadhaarHash: Map<string, User>;
  lawyersById: Map<string, Lawyer>;
  lawyersByBarId: Map<string, Lawyer>;
  bookingsById: Map<string, Booking>;
  bookingsByUserId: Map<string, Booking[]>;
  bookingsByLawyerId: Map<string, Booking[]>;
  consultationsById: Map<string, ConsultationRecord>;
  consultationsByBookingId: Map<string, ConsultationRecord>;
  consultationsByUserId: Map<string, ConsultationRecord[]>;
  consultationsByLawyerId: Map<string, ConsultationRecord[]>;
  chatsByUserId: Map<string, ChatSession[]>;
  paymentsByUserId: Map<string, PaymentRecord[]>;
}

function ensureDbFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
  }
}

export function readDb(): DatabaseSchema {
  ensureDbFile();
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as DatabaseSchema;
}

function pushGrouped<K, V>(map: Map<K, V[]>, key: K, item: V): void {
  const list = map.get(key);
  if (list) {
    list.push(item);
  } else {
    map.set(key, [item]);
  }
}

/**
 * Builds O(1) lookup indexes over the database in a single linear pass,
 * eliminating N+1 / O(N*M) nested queries across routes.
 */
export function buildDbIndexes(db: DatabaseSchema): IndexedDb {
  const usersById = new Map<string, User>();
  const usersByAadhaarHash = new Map<string, User>();
  for (const u of db.users) {
    usersById.set(u.id, u);
    if (u.aadhaarHash) {
      usersByAadhaarHash.set(u.aadhaarHash, u);
    }
  }

  const lawyersById = new Map<string, Lawyer>();
  const lawyersByBarId = new Map<string, Lawyer>();
  for (const l of db.lawyers) {
    lawyersById.set(l.id, l);
    lawyersByBarId.set(l.barCouncilId.toLowerCase(), l);
  }

  const bookingsById = new Map<string, Booking>();
  const bookingsByUserId = new Map<string, Booking[]>();
  const bookingsByLawyerId = new Map<string, Booking[]>();
  for (const b of db.bookings) {
    bookingsById.set(b.id, b);
    pushGrouped(bookingsByUserId, b.userId, b);
    pushGrouped(bookingsByLawyerId, b.lawyerId, b);
  }

  const consultationsById = new Map<string, ConsultationRecord>();
  const consultationsByBookingId = new Map<string, ConsultationRecord>();
  const consultationsByUserId = new Map<string, ConsultationRecord[]>();
  const consultationsByLawyerId = new Map<string, ConsultationRecord[]>();
  for (const c of db.consultations) {
    consultationsById.set(c.id, c);
    consultationsByBookingId.set(c.bookingId, c);
    pushGrouped(consultationsByUserId, c.userId, c);
    pushGrouped(consultationsByLawyerId, c.lawyerId, c);
  }

  const chatsByUserId = new Map<string, ChatSession[]>();
  for (const ch of db.chats) {
    if (ch.userId) {
      pushGrouped(chatsByUserId, ch.userId, ch);
    }
  }

  const paymentsByUserId = new Map<string, PaymentRecord[]>();
  for (const p of db.payments) {
    pushGrouped(paymentsByUserId, p.userId, p);
  }

  return {
    raw: db,
    usersById,
    usersByAadhaarHash,
    lawyersById,
    lawyersByBarId,
    bookingsById,
    bookingsByUserId,
    bookingsByLawyerId,
    consultationsById,
    consultationsByBookingId,
    consultationsByUserId,
    consultationsByLawyerId,
    chatsByUserId,
    paymentsByUserId,
  };
}

export function readIndexedDb(): IndexedDb {
  return buildDbIndexes(readDb());
}

export function paginateArray<T>(
  items: T[],
  rawPage: string | number | null | undefined,
  rawLimit: string | number | null | undefined,
  defaultLimit = 10,
  maxLimit = 50
): { items: T[]; pagination: PaginationMeta } {
  const parsedPage = Number(rawPage);
  const parsedLimit = Number(rawLimit);
  const limit = Number.isFinite(parsedLimit) && parsedLimit > 0
    ? Math.min(Math.floor(parsedLimit), maxLimit)
    : defaultLimit;
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Number.isFinite(parsedPage) && parsedPage > 0
    ? Math.min(Math.floor(parsedPage), totalPages)
    : 1;
  const start = (page - 1) * limit;
  const sliced = items.slice(start, start + limit);

  return {
    items: sliced,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export async function updateDb<T>(
  mutator: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  const previous = writeLock;
  let release!: () => void;
  writeLock = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previous;
  try {
    const db = readDb();
    const result = await mutator(db);
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf8");
    fs.renameSync(tmpPath, DB_PATH);
    return result;
  } finally {
    release();
  }
}
