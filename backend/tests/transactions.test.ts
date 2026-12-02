import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { after, before, beforeEach, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { connectDB, disconnectDB } from '../src/config/db';
import { TransactionModel } from '../src/models/Transaction';

interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  errors?: Record<string, string[]>;
}

interface TransactionPayload {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

let mongoServer: MongoMemoryServer;
let server: http.Server;
let baseUrl: string;

const requestJson = async <T>(
  path: string,
  options?: RequestInit
): Promise<{ status: number; body: ApiResponse<T> }> => {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });
  const body = (await response.json()) as ApiResponse<T>;
  return { status: response.status, body };
};

describe('Transactions REST API', () => {
  before(async () => {
    const downloadDir = path.resolve(process.cwd(), '.data', 'mongodb-binaries');
    fs.mkdirSync(downloadDir, { recursive: true });
    mongoServer = await MongoMemoryServer.create({
      binary: { downloadDir },
    });
    await connectDB(mongoServer.getUri());
    const app = createApp();
    server = app.listen(0);
    await new Promise<void>((resolve) => {
      server.once('listening', () => resolve());
    });
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Failed to bind test server port');
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await disconnectDB();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await TransactionModel.deleteMany({});
  });

  it('creates, reads, updates, and deletes a transaction', async () => {
    const createRes = await requestJson<TransactionPayload>(
      '/api/transactions',
      {
        method: 'POST',
        body: JSON.stringify({
          type: 'income',
          amount: 2500,
          category: 'Salary',
          description: 'Monthly paycheck',
          date: '2026-12-01',
        }),
      }
    );

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.ok(createRes.body.data?.id);
    assert.equal(createRes.body.data?.amount, 2500);
    assert.equal(createRes.body.data?.category, 'Salary');

    const id = createRes.body.data!.id;

    const getOneRes = await requestJson<TransactionPayload>(
      `/api/transactions/${id}`
    );
    assert.equal(getOneRes.status, 200);
    assert.equal(getOneRes.body.data?.description, 'Monthly paycheck');

    const updateRes = await requestJson<TransactionPayload>(
      `/api/transactions/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          type: 'income',
          amount: 2750,
          category: 'Freelancing',
          description: 'Updated project invoice',
          date: '2026-12-02',
        }),
      }
    );

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data?.amount, 2750);
    assert.equal(updateRes.body.data?.category, 'Freelancing');

    const deleteRes = await requestJson(`/api/transactions/${id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 200);

    const afterDeleteRes = await requestJson(`/api/transactions/${id}`);
    assert.equal(afterDeleteRes.status, 404);
  });

  it('rejects invalid payloads with clear validation messages', async () => {
    const invalidAmount = await requestJson('/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        type: 'expense',
        amount: 0,
        category: 'Food',
        description: 'Zero amount',
        date: '2026-12-02',
      }),
    });
    assert.equal(invalidAmount.status, 400);
    assert.match(invalidAmount.body.message ?? '', /greater than 0/i);

    const mismatchedCategory = await requestJson('/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        type: 'income',
        amount: 100,
        category: 'Food',
        description: 'Wrong category for income',
        date: '2026-12-02',
      }),
    });
    assert.equal(mismatchedCategory.status, 400);

    const longDesc = await requestJson('/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        type: 'expense',
        amount: 50,
        category: 'Food',
        description: 'a'.repeat(201),
        date: '2026-12-02',
      }),
    });
    assert.equal(longDesc.status, 400);
  });

  it('filters, searches, sorts, and paginates transactions', async () => {
    const seed = [
      {
        type: 'income',
        amount: 3000,
        category: 'Salary',
        description: 'December salary',
        date: '2026-12-01',
      },
      {
        type: 'expense',
        amount: 45,
        category: 'Food',
        description: 'Lunch cafe',
        date: '2026-12-02',
      },
      {
        type: 'expense',
        amount: 120,
        category: 'Transport',
        description: 'Monthly metro pass',
        date: '2026-12-03',
      },
      {
        type: 'expense',
        amount: 60,
        category: 'Food',
        description: 'Grocery store',
        date: '2026-12-04',
      },
    ];

    for (const item of seed) {
      await requestJson('/api/transactions', {
        method: 'POST',
        body: JSON.stringify(item),
      });
    }

    const foodExpenses = await requestJson<TransactionPayload[]>(
      '/api/transactions?type=expense&category=Food&sortBy=date&sortOrder=asc'
    );
    assert.equal(foodExpenses.status, 200);
    assert.equal(foodExpenses.body.data?.length, 2);
    assert.equal(foodExpenses.body.data?.[0].description, 'Lunch cafe');

    const searched = await requestJson<TransactionPayload[]>(
      '/api/transactions?search=metro'
    );
    assert.equal(searched.status, 200);
    assert.equal(searched.body.data?.length, 1);
    assert.equal(searched.body.data?.[0].category, 'Transport');

    const paginated = await requestJson<TransactionPayload[]>(
      '/api/transactions?page=2&limit=2&sortBy=date&sortOrder=desc'
    );
    assert.equal(paginated.status, 200);
    assert.equal(paginated.body.data?.length, 2);
    assert.equal(paginated.body.pagination?.total, 4);
    assert.equal(paginated.body.pagination?.totalPages, 2);
  });

  it('allows CORS preflight from localhost dev ports such as 5174', async () => {
    const preflight = await fetch(`${baseUrl}/api/transactions`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5174',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type',
      },
    });
    assert.equal(preflight.status, 204);
    assert.equal(
      preflight.headers.get('access-control-allow-origin'),
      'http://localhost:5174'
    );
  });
});
