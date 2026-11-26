#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6f03cce422da79816919bc956fbd3105e6e30e6b4203b831c0183f2cf25c43bf/contract';
import endContract from '../../snapshots/6f03cce422da79816919bc956fbd3105e6e30e6b4203b831c0183f2cf25c43bf/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c3882ad1b32cc3e4677e953c8c10b3b27e064dc5080db99f1da8d743db1112fc/contract';
import startContract from '../../snapshots/c3882ad1b32cc3e4677e953c8c10b3b27e064dc5080db99f1da8d743db1112fc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'idempotency_keys',
        constraint: 'idempotency_keys_key_value_key',
      }),
      this.dropColumn({ schema: 'public', table: 'idempotency_keys', column: 'response' }),
      this.addColumn({
        schema: 'public',
        table: 'idempotency_keys',
        column: col('status', 'text', {
          notNull: true,
          default: lit('processing'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'idempotency_keys',
        column: col('status_code', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'idempotency_keys',
        column: 'expires_at',
        type: 'timestamptz(3)',
        temporaryDefault: sql`'epoch'`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'idempotency_keys',
        column: 'request_hash',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'idempotency_keys',
        column: 'user_id',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_keys',
        index: 'idx_user_key_e12c6aaa',
        columns: ['user_id', 'key_value'],
        extras: { unique: true },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
