type SelectResult = {
  all?: unknown[];
  get?: unknown;
};

let selectQueue: SelectResult[] = [];
let calls: string[] = [];
let insertedValues: Record<string, unknown>[] = [];
let updatedValues: Record<string, unknown>[] = [];
let lastSelected: unknown;

class SelectBuilder {
  constructor(private readonly result: SelectResult) {}

  from() {
    return this;
  }

  where() {
    return this;
  }

  orderBy() {
    return this;
  }

  all() {
    return this.result.all ?? [];
  }

  get() {
    lastSelected = this.result.get;
    return this.result.get;
  }
}

class InsertBuilder {
  private payload?: Record<string, unknown>;

  values(values: Record<string, unknown>) {
    calls.push('insert');
    insertedValues.push(values);
    this.payload = values;
    return this;
  }

  returning() {
    return this;
  }

  get() {
    return this.payload;
  }
}

class UpdateBuilder {
  private values?: Record<string, unknown>;

  set(values: Record<string, unknown>) {
    calls.push('update');
    updatedValues.push(values);
    this.values = values;
    return this;
  }

  where() {
    return this;
  }

  returning() {
    return this;
  }

  get() {
    return {
      ...(lastSelected as Record<string, unknown> | undefined),
      ...this.values,
    };
  }

  run() {
    return { changes: 1 };
  }
}

class DeleteBuilder {
  where() {
    return this;
  }

  run() {
    calls.push('delete');
    return { changes: 1 };
  }
}

export interface FakeDb {
  select: () => SelectBuilder;
  insert: () => InsertBuilder;
  update: () => UpdateBuilder;
  delete: () => DeleteBuilder;
  transaction: <T>(callback: (tx: FakeDb) => T) => T;
}

export const db: FakeDb = {
  select: () => new SelectBuilder(selectQueue.shift() ?? {}),
  insert: () => new InsertBuilder(),
  update: () => new UpdateBuilder(),
  delete: () => new DeleteBuilder(),
  transaction: (callback) => callback(db),
};

export function queueSelect(result: SelectResult) {
  selectQueue.push(result);
}

export function resetFakeDb() {
  selectQueue = [];
  calls = [];
  insertedValues = [];
  updatedValues = [];
  lastSelected = undefined;
}

export function getCalls() {
  return [...calls];
}

export function getInsertedValues() {
  return [...insertedValues];
}

export function getUpdatedValues() {
  return [...updatedValues];
}
