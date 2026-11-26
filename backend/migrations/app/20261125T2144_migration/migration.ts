#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract';
import startContract from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/6f03cce422da79816919bc956fbd3105e6e30e6b4203b831c0183f2cf25c43bf/contract';
import endContract from '../../snapshots/6f03cce422da79816919bc956fbd3105e6e30e6b4203b831c0183f2cf25c43bf/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey, sql } from '@prisma/orm-postgres/migration';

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
      this.createTable({
        schema: 'public',
        table: 'flights',
        columns: [
          col('arrival_time', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-string@1', typeParams: { precision: 3 } },
          }),
          col('departure_time', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-string@1', typeParams: { precision: 3 } },
          }),
          col('end_full', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('end_short', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('flight_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('start_full', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('start_short', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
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
