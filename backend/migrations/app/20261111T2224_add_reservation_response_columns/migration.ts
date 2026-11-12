#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/32236d1eac6fc05989b068e25ea126e24429132d6af23dedc978754609c8699b/contract';
import startContract from '../../snapshots/32236d1eac6fc05989b068e25ea126e24429132d6af23dedc978754609c8699b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract';
import endContract from '../../snapshots/4e69990cd337402e90732f05ae828d977085461c90a404f153ba16de914de44e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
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
