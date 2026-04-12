import { pgTable, uuid, text, timestamp, boolean, numeric, jsonb, date, check, index, integer } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

// --- Shared Columns ---
const timestamps = {
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    deletedAt: timestamp('deleted_at'), // Soft delete
};

// --- Auth Domain ---
export const users = pgTable('users', {
    id: uuid('id').primaryKey().defaultRandom(),
    email: text('email').unique().notNull(),
    passwordHash: text('password_hash').notNull(),
    firstName: text('first_name').notNull().default(''),
    lastName: text('last_name').notNull().default(''),
    role: text('role').default('user').notNull(), // 'user', 'admin', 'auditor'
    isVerified: boolean('is_verified').default(false),
    ...timestamps,
});

export const emailVerificationTokens = pgTable('email_verification_tokens', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    usedAt: timestamp('used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const identityVerifications = pgTable('identity_verifications', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    idNumber: text('id_number'), // Encrypted at app layer usually, or use pgcrypto
    status: text('status').default('pending'), // pending, verified, rejected
    documentRefs: jsonb('document_refs'), // Array of vault IDs
    ...timestamps,
});

// --- Property & Billing Domain ---
export const properties = pgTable('properties', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    address: text('address').notNull(),
    municipality: text('municipality').notNull(),
    erfNumber: text('erf_number'),
    marketValue: numeric('market_value'),
    ...timestamps,
});

export const municipalAccounts = pgTable('municipal_accounts', {
    id: uuid('id').primaryKey().defaultRandom(),
    propertyId: uuid('property_id').references(() => properties.id).notNull(),
    accountNumber: text('account_number').notNull(),
    ...timestamps,
});

export const bills = pgTable('bills', {
    id: uuid('id').primaryKey().defaultRandom(),
    accountId: uuid('account_id').references(() => municipalAccounts.id).notNull(),
    periodStart: date('period_start').notNull(),
    periodEnd: date('period_end').notNull(),
    totalDue: numeric('total_due').notNull(),
    status: text('status').default('ingesting'), // ingesting, verified, paid, overdue
    fileId: uuid('file_id'), // Reference to Document/Vault
    ...timestamps,
}, (table) => ({
    accountIdx: index('bills_account_idx').on(table.accountId),
}));

export const billLineItems = pgTable('bill_line_items', {
    id: uuid('id').primaryKey().defaultRandom(),
    billId: uuid('bill_id').references(() => bills.id).notNull(),
    description: text('description').notNull(),
    amount: numeric('amount').notNull(),
    category: text('category').notNull(), // rates, water, elec, refuse, vat
});

export const tariffs = pgTable('tariffs', {
    id: uuid('id').primaryKey().defaultRandom(),
    municipality: text('municipality').notNull(),
    category: text('category').notNull(),
    year: integer('year').notNull(),
    rate: numeric('rate').notNull(),
    config: jsonb('config'), // Step tariffs etc
});

// --- Ledger & Payments ---
export const ledgerEntries = pgTable('ledger_entries', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    accountId: uuid('account_id').references(() => municipalAccounts.id),
    type: text('type').notNull(), // debit (bill), credit (payment)
    amount: numeric('amount').notNull(),
    referenceId: uuid('reference_id'), // polymorphic: bill_id or payment_id
    description: text('description'),
    ...timestamps,
});

export const payments = pgTable('payments', {
    id: uuid('id').primaryKey().defaultRandom(),
    billId: uuid('bill_id').references(() => bills.id),
    userId: uuid('user_id').references(() => users.id).notNull(),
    amount: numeric('amount').notNull(),
    provider: text('provider').notNull(), // paygate, stripe
    providerRef: text('provider_ref'),
    status: text('status').default('pending'),
    ...timestamps,
});

// --- Cases & Vault ---
export const cases = pgTable('cases', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    propertyId: uuid('property_id').references(() => properties.id),
    type: text('type').notNull(), // objection, dispute
    status: text('status').default('draft'),
    step: integer('step').default(1),
    meta: jsonb('meta'),
    ...timestamps,
});

export const documents = pgTable('documents', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id).notNull(),
    caseId: uuid('case_id').references(() => cases.id), // Optional link
    filename: text('filename').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    storagePath: text('storage_path').notNull(),
    checksumSha256: text('checksum_sha256').notNull(),
    isEncrypted: boolean('is_encrypted').default(true),
    status: text('status').default('scanned'), // scanned, clean, infected
    ...timestamps,
});

export const deadlines = pgTable('deadlines', {
    id: uuid('id').primaryKey().defaultRandom(),
    caseId: uuid('case_id').references(() => cases.id),
    title: text('title').notNull(),
    dueDate: timestamp('due_date').notNull(),
    isCompleted: boolean('is_completed').default(false),
    ...timestamps,
});

export const auditEvents = pgTable('audit_events', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id),
    action: text('action').notNull(), // 'login', 'upload_doc', 'submit_case'
    resourceId: uuid('resource_id'),
    details: jsonb('details'),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
