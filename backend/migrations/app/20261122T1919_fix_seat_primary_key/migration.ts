#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract';
import startContract from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/c3882ad1b32cc3e4677e953c8c10b3b27e064dc5080db99f1da8d743db1112fc/contract';
import endContract from '../../snapshots/c3882ad1b32cc3e4677e953c8c10b3b27e064dc5080db99f1da8d743db1112fc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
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
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
