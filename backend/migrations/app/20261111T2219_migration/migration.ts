#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1546311adc6859db70803ed1a92e04a6a6328dedc6ae12936c404ff4e2a81040/contract';
import startContract from '../../snapshots/1546311adc6859db70803ed1a92e04a6a6328dedc6ae12936c404ff4e2a81040/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract';
import endContract from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'seats',
        column: col('reserved_at', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'idempotency_keys',
        column: 'response',
        type: 'json',
        temporaryDefault: sql`'{}'::json`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
