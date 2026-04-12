import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import { config } from '../config';
import * as schema from './schema';
import fp from 'fastify-plugin';

const client = new Client({
    connectionString: config.db.connectionString,
});

export const db = drizzle(client, { schema });

export const databasePlugin = fp(async (app) => {
    await client.connect();
    app.decorate('db', db);
    app.addHook('onClose', async () => {
        await client.end();
    });
});
