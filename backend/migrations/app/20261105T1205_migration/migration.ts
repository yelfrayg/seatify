#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1546311adc6859db70803ed1a92e04a6a6328dedc6ae12936c404ff4e2a81040/contract';
import startContract from '../../snapshots/1546311adc6859db70803ed1a92e04a6a6328dedc6ae12936c404ff4e2a81040/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/32236d1eac6fc05989b068e25ea126e24429132d6af23dedc978754609c8699b/contract';
import endContract from '../../snapshots/32236d1eac6fc05989b068e25ea126e24429132d6af23dedc978754609c8699b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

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
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
