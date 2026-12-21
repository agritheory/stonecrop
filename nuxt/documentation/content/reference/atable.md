---
title: ATable API Reference
description: Advanced table with tree and Gantt views
---

# Atable API Reference

> This documentation is automatically generated from the TypeScript API.

## Vue Components

### ACell

Vue component exported from @stonecrop/atable.

```typescript
import { ACell } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| colIndex | `number` | yes |  |  |
| rowIndex | `number` | yes |  |  |
| store | `TableStore` | yes |  |  |
| addNavigation | `boolean \| KeypressHandlers \| undefined` | no | `true` |  |
| tabIndex | `number \| undefined` | no | `0` |  |
| pinned | `boolean \| undefined` | no | `false` |  |
| debounce | `number \| undefined` | no | `300` |  |

**Exposed:**

| Name | Type |
|------|------|
| currentData | `string` |

### ACellShell

Vue component exported from @stonecrop/atable.

```typescript
import { ACellShell } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| store | `TableStore` | yes |  |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{}` |  |

### AGanttCell

Vue component exported from @stonecrop/atable.

```typescript
import { AGanttCell } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| store | `TableStore` | yes |  |  |
| columnsCount | `number` | yes |  |  |
| rowIndex | `number` | yes |  |  |
| colIndex | `number` | yes |  |  |
| start | `number \| undefined` | no | `0` |  |
| end | `number \| undefined` | no | `0` |  |
| colspan | `number \| undefined` | no | `1` |  |
| label | `string \| undefined` | no | `""` |  |
| color | `string \| undefined` | no | `"#cccccc"` |  |

**Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| connection:create | `[connection: ConnectionPath]` |  |

**Exposed:**

| Name | Type |
|------|------|
| barStyle | `StyleValue` |
| cleanupConnectionDrag | `(handleMouseMove: (event: MouseEvent) => void, handleMouseUp: (event: MouseEvent) => void) => void` |
| currentEnd | `number` |
| handleConnectionDrop | `(upEvent: MouseEvent, sourceSide: "left" \| "right") => void` |
| isLeftConnectionDragging | `boolean` |
| isLeftConnectionVisible | `boolean` |
| isRightConnectionDragging | `boolean` |
| isRightConnectionVisible | `boolean` |
| showDragPreview | `boolean` |

### ARow

Vue component exported from @stonecrop/atable.

```typescript
import { ARow } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| rowIndex | `number` | yes |  |  |
| store | `TableStore` | yes |  |  |
| tabIndex | `number \| undefined` | no | `-1` |  |
| addNavigation | `boolean \| KeypressHandlers \| undefined` | no | `false` |  |

**Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| row:action | `[type: RowActionType, rowIndex: number, event?: MouseEvent \| undefined]` |  |
| row:click | `[rowIndex: number, event: MouseEvent]` |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| index | `{}` |  |
| default | `{}` |  |
| content | `{ row: { [x: string]: any; indent?: number \| undefined; parent?: number \| undefined; gantt?: { color?: string \| undefined; startIndex?: number \| undefined; endIndex?: number \| undefined; colspan?: number \| undefined; } \| undefined; }; rowIndex: number; store: TableStore; }` |  |

### ARowActions

Vue component exported from @stonecrop/atable.

```typescript
import { ARowActions } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| rowIndex | `number` | yes |  |  |
| store | `TableStore` | yes |  |  |
| config | `RowActionsConfig` | yes |  |  |
| position | `"end" \| "before-index" \| "after-index" \| undefined` | no |  |  |

**Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| action | `[type: RowActionType, rowIndex: number, event?: MouseEvent \| undefined]` |  |

### ATable

Vue component exported from @stonecrop/atable.

```typescript
import { ATable } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| id | `string \| undefined` | no | `""` |  |
| config | `TableConfig \| undefined` | no | `new Object()` |  |
| schema | `ColumnSchema[] \| undefined` | no | `[]` |  |
| linkResolver | `LinkResolverFn \| undefined` | no | `undefined` |  |
| getRecords | `((options?: GetRecordsOptions \| undefined) => Promise<GetRecordsResult>) \| undefined` | no | `undefined` |  |
| sourceKey | `string \| undefined` | no | `undefined` |  |
| identityField | `string \| undefined` | no | `undefined` |  |
| rows | `TableRow[]` | yes |  |  |
| columns | `TableColumn[] \| undefined` | no |  |  |

**Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| row:click | `[event: RowClickEvent]` |  |
| update:rows | `[value: TableRow[]]` |  |
| update:columns | `[value: TableColumn[] \| undefined]` |  |
| cellUpdate | `[{ colIndex: number; rowIndex: number; newValue: any; oldValue: any; }]` |  |
| gantt:drag | `[event: GanttDragEvent]` |  |
| connection:event | `[event: ConnectionEvent]` |  |
| columns:update | `[columns: TableColumn[]]` |  |
| row:add | `[event: RowAddEvent]` |  |
| row:delete | `[event: RowDeleteEvent]` |  |
| row:duplicate | `[event: RowDuplicateEvent]` |  |
| row:add-child | `[event: RowInsertEvent]` |  |
| row:add-sibling | `[event: RowInsertEvent]` |  |
| row:insert-above | `[event: RowInsertEvent]` |  |
| row:insert-below | `[event: RowInsertEvent]` |  |
| row:move | `[event: RowMoveEvent]` |  |
| row:open | `[event: RowClickEvent]` |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| header | `{ data: TableStore; }` |  |
| body | `{ data: TableStore; }` |  |
| content | `{ row: { [x: string]: any; indent?: number \| undefined; parent?: number \| undefined; gantt?: { color?: string \| undefined; startIndex?: number \| undefined; endIndex?: number \| undefined; colspan?: number \| undefined; } \| undefined; }; rowIndex: number; store: TableStore; }` |  |
| empty | `{ data: TableStore; filtered: boolean; add: () => void; }` |  |
| add | `{ data: TableStore; add: () => void; }` |  |
| footer | `{ data: TableStore; page: TablePagination; }` |  |
| modal | `{ data: TableStore; }` |  |

**Exposed:**

| Name | Type |
|------|------|
| store | `TableStore` |
| pagination | `TablePagination` |
| createConnection | `(fromHandleId: string, toHandleId: string, options?: { style?: { color?: string \| undefined; width?: number \| undefined; } \| undefined; label?: string \| undefined; } \| undefined) => ConnectionPath \| null` |
| deleteConnection | `(connectionId: string) => boolean` |
| getConnectionsForBar | `(barId: string) => { id: string; from: { barId: string; side: "left" \| "right"; }; to: { barId: string; side: "left" \| "right"; }; style?: { color?: string \| undefined; width?: number \| undefined; } \| undefined; label?: string \| undefined; }[]` |
| getHandlesForBar | `(barId: string) => { id: string; rowIndex: number; colIndex: number; side: "left" \| "right"; position: { x: number; y: number; }; visible: boolean; barId: string; }[]` |
| addRow | `(rowData?: Partial<TableRow> \| undefined, position?: number \| "start" \| "end") => number` |
| addChildRow | `(rowIndex: number, rowData?: Partial<TableRow> \| undefined) => number` |
| addSiblingRow | `(rowIndex: number, rowData?: Partial<TableRow> \| undefined) => number` |
| deleteRow | `(rowIndex: number) => TableRow \| null` |
| duplicateRow | `(rowIndex: number) => number` |
| insertRowAbove | `(rowIndex: number, rowData?: Partial<TableRow> \| undefined) => number` |
| insertRowBelow | `(rowIndex: number, rowData?: Partial<TableRow> \| undefined) => number` |
| moveRow | `(fromIndex: number, toIndex: number) => boolean` |

### ATableEmptyRow

Vue component exported from @stonecrop/atable.

```typescript
import { ATableEmptyRow } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| colspan | `number` | yes |  | Columns the row spans: data columns, the index column (unless uncounted), and row actions when enabled. |
| addable | `boolean \| undefined` | no |  | Whether the host lets this table take a new row. The component never infers it. |
| filtered | `boolean \| undefined` | no |  | Whether rows exist but the active filters hide them all. |

**Events:**

| Event | Payload | Description |
|-------|---------|-------------|
| add | `[]` |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{ filtered: boolean; }` |  |

### ATableHeader

Vue component exported from @stonecrop/atable.

```typescript
import { ATableHeader } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| columns | `TableColumn[]` | yes |  |  |
| store | `TableStore` | yes |  |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{}` |  |

### ATableLoading

Vue component exported from @stonecrop/atable.

```typescript
import { ATableLoading } from '@stonecrop/atable'
```

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{}` |  |

### ATableLoadingBar

Vue component exported from @stonecrop/atable.

```typescript
import { ATableLoadingBar } from '@stonecrop/atable'
```

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{}` |  |

### ATableModal

Vue component exported from @stonecrop/atable.

```typescript
import { ATableModal } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| store | `TableStore` | yes |  |  |

**Slots:**

| Slot | Props | Description |
|------|-------|-------------|
| default | `{}` |  |

### ATablePaginationFooter

Vue component exported from @stonecrop/atable.

```typescript
import { ATablePaginationFooter } from '@stonecrop/atable'
```

**Props:**

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| columnCount | `number` | yes |  |  |
| showFooter | `boolean` | yes |  |  |
| hasMore | `boolean` | yes |  |  |
| hasPrev | `boolean` | yes |  |  |
| hasNext | `boolean` | yes |  |  |
| hasLocalNext | `boolean` | yes |  |  |
| hasEverHadMore | `boolean` | yes |  |  |
| loadedCount | `number` | yes |  |  |
| loading | `boolean` | yes |  |  |
| next | `() => Promise<void>` | yes |  |  |
| prev | `() => void` | yes |  |  |
| errorMessage | `string \| undefined` | no |  | Why the last server read failed. |
| firstPageFailed | `boolean \| undefined` | no |  | Whether the failed read was the first page, which the footer then stands in for. |
| retry | `(() => Promise<void>) \| undefined` | no |  | Reads the first page again. |

## Functions

### cellOverlayContainer

Container that `ATableModal` overlays position against.

**Signature:**

```typescript
export declare function cellOverlayContainer(cell: HTMLElement): HTMLElement | null;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| cell | `HTMLElement` |  |

### computeCellOverlayStyle

Positions a sibling overlay below the active cell, aligned to its left edge, clamped to the table container width — same rules as `ATableModal`.

**Signature:**

```typescript
export declare function computeCellOverlayStyle(input: CellOverlayPositionInput): StyleValue;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| input | `CellOverlayPositionInput` |  |

### createTableStore

Create a table store

**Signature:**

```typescript
createTableStore: (initData: {
    columns: TableColumn[];
    rows: TableRow[];
    id?: string;
    config?: TableConfig;
    identityField?: string;
    modal?: TableModal;
    linkResolver?: ((doctype: string, id: string) => Promise<string | undefined>) | null;
}) => import("pinia").Store<`table-${string}`, Pick<{
    columns: import("vue").Ref<{
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[], TableColumn[] | {
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[]>;
    config: import("vue").Ref<{
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }, TableConfig | {
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }>;
    connectionHandles: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[], ConnectionHandle[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[]>;
    connectionPaths: import("vue").Ref<{
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[], ConnectionPath[] | {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[]>;
    display: import("vue").WritableComputedRef<TableDisplay[], TableDisplay[]>;
    filterState: import("vue").Ref<FilterStateRecord, FilterStateRecord>;
    ganttBars: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[], GanttBarInfo[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[]>;
    identityField: import("vue").Ref<string | undefined, string | undefined>;
    modal: import("vue").Ref<{
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }, TableModal | {
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }>;
    rowKeys: import("vue").Ref<string[], string[]>;
    rows: import("vue").Ref<{
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[], TableRow[] | {
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[]>;
    sortState: import("vue").Ref<{
        column: number | null;
        direction: "asc" | "desc" | null;
    }, {
        column: number | null;
        direction: "asc" | "desc" | null;
    } | {
        column: number | null;
        direction: "asc" | "desc" | null;
    }>;
    table: import("vue").ComputedRef<Record<string, any>>;
    updates: import("vue").Ref<Record<string, string>, Record<string, string>>;
    columnCount: import("vue").ComputedRef<number>;
    hasRowActions: import("vue").ComputedRef<boolean>;
    filteredRows: import("vue").ComputedRef<(TableRow & {
        originalIndex: number;
    })[]>;
    hasPinnedColumns: import("vue").ComputedRef<boolean>;
    isGanttView: import("vue").ComputedRef<boolean>;
    isTreeView: import("vue").ComputedRef<boolean>;
    isDependencyGraphEnabled: import("vue").ComputedRef<boolean>;
    numberedRowWidth: import("vue").ComputedRef<string>;
    zeroColumn: import("vue").ComputedRef<boolean>;
    linkResolver: ((doctype: string, id: string) => Promise<string | undefined>) | null;
    addChildRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    addRow: (rowData?: Partial<TableRow>, position?: "start" | "end" | number) => number;
    addSiblingRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    applySortOrder: (rowIndex: number) => number;
    clearFilter: (colIndex: number) => void;
    closeModal: (event: MouseEvent) => void;
    closeCellShell: () => void;
    closeOverlays: (event: MouseEvent) => void;
    createConnection: (fromHandleId: string, toHandleId: string, options?: {
        style?: ConnectionPath["style"];
        label?: string;
    }) => ConnectionPath | null;
    deleteConnection: (connectionId: string) => boolean;
    deleteRow: (rowIndex: number) => TableRow | null;
    duplicateRow: (rowIndex: number) => number;
    getCellData: (colIndex: number, rowIndex: number) => any;
    getCellDisplayValue: (colIndex: number, rowIndex: number) => any;
    getConnectionsForBar: (barId: string) => {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[];
    getFormattedValue: (colIndex: number, rowIndex: number, value: any) => any;
    getHandlesForBar: (barId: string) => {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[];
    getHeaderCellStyle: (column: TableColumn) => CSSProperties;
    getRowExpandSymbol: (rowIndex: number) => "" | "▼" | "►";
    insertRowAbove: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    insertRowBelow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    isRowGantt: (rowIndex: number) => boolean;
    openCellShell: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds, component: string, componentProps?: Record<string, unknown>) => void;
    openTuplePicker: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds) => void;
    closeTuplePicker: () => void;
    isRowVisible: (rowIndex: number) => boolean | undefined;
    moveRow: (fromIndex: number, toIndex: number) => boolean;
    registerConnectionHandle: (handleInfo: ConnectionHandle) => void;
    registerGanttBar: (barInfo: GanttBarInfo) => void;
    resizeColumn: (colIndex: number, newWidth: number) => void;
    setCellData: (colIndex: number, rowIndex: number, value: any) => void;
    setCellText: (colIndex: number, rowIndex: number, value: string) => void;
    setFilter: (colIndex: number, filter: FilterState) => void;
    shownNeighbour: (rowIndex: number, step: -1 | 1) => number;
    sortByColumn: (colIndex: number) => void;
    toggleRowExpand: (rowIndex: number) => void;
    unregisterConnectionHandle: (handleId: string) => void;
    unregisterGanttBar: (barId: string) => void;
    updateGanttBar: (event: GanttDragEvent) => void;
    updateRows: (newRows: TableRow[]) => void;
}, "columns" | "config" | "connectionHandles" | "connectionPaths" | "filterState" | "ganttBars" | "identityField" | "modal" | "rowKeys" | "rows" | "sortState" | "updates" | "linkResolver">, Pick<{
    columns: import("vue").Ref<{
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[], TableColumn[] | {
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[]>;
    config: import("vue").Ref<{
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }, TableConfig | {
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }>;
    connectionHandles: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[], ConnectionHandle[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[]>;
    connectionPaths: import("vue").Ref<{
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[], ConnectionPath[] | {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[]>;
    display: import("vue").WritableComputedRef<TableDisplay[], TableDisplay[]>;
    filterState: import("vue").Ref<FilterStateRecord, FilterStateRecord>;
    ganttBars: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[], GanttBarInfo[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[]>;
    identityField: import("vue").Ref<string | undefined, string | undefined>;
    modal: import("vue").Ref<{
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }, TableModal | {
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }>;
    rowKeys: import("vue").Ref<string[], string[]>;
    rows: import("vue").Ref<{
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[], TableRow[] | {
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[]>;
    sortState: import("vue").Ref<{
        column: number | null;
        direction: "asc" | "desc" | null;
    }, {
        column: number | null;
        direction: "asc" | "desc" | null;
    } | {
        column: number | null;
        direction: "asc" | "desc" | null;
    }>;
    table: import("vue").ComputedRef<Record<string, any>>;
    updates: import("vue").Ref<Record<string, string>, Record<string, string>>;
    columnCount: import("vue").ComputedRef<number>;
    hasRowActions: import("vue").ComputedRef<boolean>;
    filteredRows: import("vue").ComputedRef<(TableRow & {
        originalIndex: number;
    })[]>;
    hasPinnedColumns: import("vue").ComputedRef<boolean>;
    isGanttView: import("vue").ComputedRef<boolean>;
    isTreeView: import("vue").ComputedRef<boolean>;
    isDependencyGraphEnabled: import("vue").ComputedRef<boolean>;
    numberedRowWidth: import("vue").ComputedRef<string>;
    zeroColumn: import("vue").ComputedRef<boolean>;
    linkResolver: ((doctype: string, id: string) => Promise<string | undefined>) | null;
    addChildRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    addRow: (rowData?: Partial<TableRow>, position?: "start" | "end" | number) => number;
    addSiblingRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    applySortOrder: (rowIndex: number) => number;
    clearFilter: (colIndex: number) => void;
    closeModal: (event: MouseEvent) => void;
    closeCellShell: () => void;
    closeOverlays: (event: MouseEvent) => void;
    createConnection: (fromHandleId: string, toHandleId: string, options?: {
        style?: ConnectionPath["style"];
        label?: string;
    }) => ConnectionPath | null;
    deleteConnection: (connectionId: string) => boolean;
    deleteRow: (rowIndex: number) => TableRow | null;
    duplicateRow: (rowIndex: number) => number;
    getCellData: (colIndex: number, rowIndex: number) => any;
    getCellDisplayValue: (colIndex: number, rowIndex: number) => any;
    getConnectionsForBar: (barId: string) => {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[];
    getFormattedValue: (colIndex: number, rowIndex: number, value: any) => any;
    getHandlesForBar: (barId: string) => {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[];
    getHeaderCellStyle: (column: TableColumn) => CSSProperties;
    getRowExpandSymbol: (rowIndex: number) => "" | "▼" | "►";
    insertRowAbove: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    insertRowBelow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    isRowGantt: (rowIndex: number) => boolean;
    openCellShell: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds, component: string, componentProps?: Record<string, unknown>) => void;
    openTuplePicker: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds) => void;
    closeTuplePicker: () => void;
    isRowVisible: (rowIndex: number) => boolean | undefined;
    moveRow: (fromIndex: number, toIndex: number) => boolean;
    registerConnectionHandle: (handleInfo: ConnectionHandle) => void;
    registerGanttBar: (barInfo: GanttBarInfo) => void;
    resizeColumn: (colIndex: number, newWidth: number) => void;
    setCellData: (colIndex: number, rowIndex: number, value: any) => void;
    setCellText: (colIndex: number, rowIndex: number, value: string) => void;
    setFilter: (colIndex: number, filter: FilterState) => void;
    shownNeighbour: (rowIndex: number, step: -1 | 1) => number;
    sortByColumn: (colIndex: number) => void;
    toggleRowExpand: (rowIndex: number) => void;
    unregisterConnectionHandle: (handleId: string) => void;
    unregisterGanttBar: (barId: string) => void;
    updateGanttBar: (event: GanttDragEvent) => void;
    updateRows: (newRows: TableRow[]) => void;
}, "display" | "table" | "columnCount" | "hasRowActions" | "filteredRows" | "hasPinnedColumns" | "isGanttView" | "isTreeView" | "isDependencyGraphEnabled" | "numberedRowWidth" | "zeroColumn">, Pick<{
    columns: import("vue").Ref<{
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[], TableColumn[] | {
        name: string;
        format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor) | undefined;
        modalComponent?: string | ((context: CellContext) => string) | undefined;
        mask?: ((value: any) => any) | undefined;
        linkDoctype?: string | undefined;
        readonly originalIndex?: number | undefined;
        component?: string | undefined;
        doctype?: string | undefined;
        label?: string | undefined;
        align?: "left" | "right" | "center" | "start" | "end" | undefined;
        edit?: boolean | undefined;
        width?: string | undefined;
        pinned?: boolean | undefined;
        resizable?: boolean | undefined;
        sortable?: boolean | undefined;
        filterable?: boolean | undefined;
        filterType?: "text" | "select" | "number" | "date" | "dateRange" | "checkbox" | "component" | undefined;
        filterOptions?: any[] | undefined;
        filterComponent?: string | undefined;
        cellComponent?: string | undefined;
        cellComponentProps?: Record<string, any> | undefined;
        modalComponentExtraProps?: Record<string, any> | undefined;
        options?: import("@stonecrop/schema").FieldOptions | undefined;
        isGantt?: boolean | undefined;
        ganttComponent?: string | undefined;
        colspan?: number | undefined;
    }[]>;
    config: import("vue").Ref<{
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }, TableConfig | {
        view?: "uncounted" | "list" | "list-expansion" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "gantt";
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    } | {
        view: "tree-gantt";
        defaultTreeExpansion?: "root" | "branch" | "leaf" | undefined;
        dependencyGraph?: boolean | undefined;
        fullWidth?: boolean | undefined;
        clickable?: boolean | undefined;
        rowActions?: {
            enabled: boolean;
            position?: "before-index" | "after-index" | "end" | undefined;
            dropdownThreshold?: number | undefined;
            forceDropdown?: boolean | undefined;
            actions?: {
                open?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                add?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addChild?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                addSibling?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                delete?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                duplicate?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertAbove?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                insertBelow?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                move?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveUp?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
                moveDown?: boolean | {
                    enabled?: boolean | undefined;
                    label?: string | undefined;
                    icon?: string | undefined;
                    handler?: ((rowIndex: number, store: import("..").TableStore) => void | boolean) | undefined;
                    disabled?: ((rowIndex: number, store: import("..").TableStore) => boolean) | undefined;
                } | undefined;
            } | undefined;
        } | undefined;
        addable?: boolean | undefined;
        pageSize?: number | undefined;
        zebra?: boolean | undefined;
    }>;
    connectionHandles: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[], ConnectionHandle[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[]>;
    connectionPaths: import("vue").Ref<{
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[], ConnectionPath[] | {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[]>;
    display: import("vue").WritableComputedRef<TableDisplay[], TableDisplay[]>;
    filterState: import("vue").Ref<FilterStateRecord, FilterStateRecord>;
    ganttBars: import("vue").Ref<{
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[], GanttBarInfo[] | {
        id: string;
        rowIndex: number;
        colIndex: number;
        startIndex: number;
        endIndex: number;
        color: string;
        position: {
            x: number;
            y: number;
        };
        label?: string | undefined;
    }[]>;
    identityField: import("vue").Ref<string | undefined, string | undefined>;
    modal: import("vue").Ref<{
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }, TableModal | {
        visible?: boolean | undefined;
        cell?: (HTMLTableCellElement | null) | undefined;
        parent?: HTMLElement | undefined;
        colIndex?: number | undefined;
        rowIndex?: number | undefined;
        component?: string | undefined;
        componentProps?: Record<string, any> | undefined;
        bottom?: number | undefined;
        height?: number | undefined;
        left?: number | undefined;
        width?: number | undefined;
    }>;
    rowKeys: import("vue").Ref<string[], string[]>;
    rows: import("vue").Ref<{
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[], TableRow[] | {
        [x: string]: any;
        indent?: number | undefined;
        parent?: number | undefined;
        gantt?: {
            color?: string | undefined;
            startIndex?: number | undefined;
            endIndex?: number | undefined;
            colspan?: number | undefined;
        } | undefined;
    }[]>;
    sortState: import("vue").Ref<{
        column: number | null;
        direction: "asc" | "desc" | null;
    }, {
        column: number | null;
        direction: "asc" | "desc" | null;
    } | {
        column: number | null;
        direction: "asc" | "desc" | null;
    }>;
    table: import("vue").ComputedRef<Record<string, any>>;
    updates: import("vue").Ref<Record<string, string>, Record<string, string>>;
    columnCount: import("vue").ComputedRef<number>;
    hasRowActions: import("vue").ComputedRef<boolean>;
    filteredRows: import("vue").ComputedRef<(TableRow & {
        originalIndex: number;
    })[]>;
    hasPinnedColumns: import("vue").ComputedRef<boolean>;
    isGanttView: import("vue").ComputedRef<boolean>;
    isTreeView: import("vue").ComputedRef<boolean>;
    isDependencyGraphEnabled: import("vue").ComputedRef<boolean>;
    numberedRowWidth: import("vue").ComputedRef<string>;
    zeroColumn: import("vue").ComputedRef<boolean>;
    linkResolver: ((doctype: string, id: string) => Promise<string | undefined>) | null;
    addChildRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    addRow: (rowData?: Partial<TableRow>, position?: "start" | "end" | number) => number;
    addSiblingRow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    applySortOrder: (rowIndex: number) => number;
    clearFilter: (colIndex: number) => void;
    closeModal: (event: MouseEvent) => void;
    closeCellShell: () => void;
    closeOverlays: (event: MouseEvent) => void;
    createConnection: (fromHandleId: string, toHandleId: string, options?: {
        style?: ConnectionPath["style"];
        label?: string;
    }) => ConnectionPath | null;
    deleteConnection: (connectionId: string) => boolean;
    deleteRow: (rowIndex: number) => TableRow | null;
    duplicateRow: (rowIndex: number) => number;
    getCellData: (colIndex: number, rowIndex: number) => any;
    getCellDisplayValue: (colIndex: number, rowIndex: number) => any;
    getConnectionsForBar: (barId: string) => {
        id: string;
        from: {
            barId: string;
            side: "left" | "right";
        };
        to: {
            barId: string;
            side: "left" | "right";
        };
        style?: {
            color?: string | undefined;
            width?: number | undefined;
        } | undefined;
        label?: string | undefined;
    }[];
    getFormattedValue: (colIndex: number, rowIndex: number, value: any) => any;
    getHandlesForBar: (barId: string) => {
        id: string;
        rowIndex: number;
        colIndex: number;
        side: "left" | "right";
        position: {
            x: number;
            y: number;
        };
        visible: boolean;
        barId: string;
    }[];
    getHeaderCellStyle: (column: TableColumn) => CSSProperties;
    getRowExpandSymbol: (rowIndex: number) => "" | "▼" | "►";
    insertRowAbove: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    insertRowBelow: (rowIndex: number, rowData?: Partial<TableRow>) => number;
    isRowGantt: (rowIndex: number) => boolean;
    openCellShell: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds, component: string, componentProps?: Record<string, unknown>) => void;
    openTuplePicker: (colIndex: number, rowIndex: number, cell: HTMLTableCellElement, bounds: CellShellBounds) => void;
    closeTuplePicker: () => void;
    isRowVisible: (rowIndex: number) => boolean | undefined;
    moveRow: (fromIndex: number, toIndex: number) => boolean;
    registerConnectionHandle: (handleInfo: ConnectionHandle) => void;
    registerGanttBar: (barInfo: GanttBarInfo) => void;
    resizeColumn: (colIndex: number, newWidth: number) => void;
    setCellData: (colIndex: number, rowIndex: number, value: any) => void;
    setCellText: (colIndex: number, rowIndex: number, value: string) => void;
    setFilter: (colIndex: number, filter: FilterState) => void;
    shownNeighbour: (rowIndex: number, step: -1 | 1) => number;
    sortByColumn: (colIndex: number) => void;
    toggleRowExpand: (rowIndex: number) => void;
    unregisterConnectionHandle: (handleId: string) => void;
    unregisterGanttBar: (barId: string) => void;
    updateGanttBar: (event: GanttDragEvent) => void;
    updateRows: (newRows: TableRow[]) => void;
}, "addChildRow" | "addRow" | "addSiblingRow" | "applySortOrder" | "clearFilter" | "closeModal" | "closeCellShell" | "closeOverlays" | "createConnection" | "deleteConnection" | "deleteRow" | "duplicateRow" | "getCellData" | "getCellDisplayValue" | "getConnectionsForBar" | "getFormattedValue" | "getHandlesForBar" | "getHeaderCellStyle" | "getRowExpandSymbol" | "insertRowAbove" | "insertRowBelow" | "isRowGantt" | "openCellShell" | "openTuplePicker" | "closeTuplePicker" | "isRowVisible" | "moveRow" | "registerConnectionHandle" | "registerGanttBar" | "resizeColumn" | "setCellData" | "setCellText" | "setFilter" | "shownNeighbour" | "sortByColumn" | "toggleRowExpand" | "unregisterConnectionHandle" | "unregisterGanttBar" | "updateGanttBar" | "updateRows">>
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| initData | `{ columns: TableColumn[]; rows: TableRow[]; id?: string; config?: TableConfig; identityField?: string; modal?: TableModal; linkResolver?: ((doctype: string, id: string) => Promise<string \| undefined>) \| null; }` | Initial data for the table store |

### install

Install all ATable components

**Signature:**

```typescript
declare function install(app: App): void;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| app | `App` | Vue app instance |

### isTableTuplePickerModal

Whether the table's open modal is one of the tuple pickers.

**Signature:**

```typescript
export declare function isTableTuplePickerModal(modal: TableModal): boolean;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| modal | `TableModal` |  |

### schemaToColumns

Convert an array of doctype field descriptors into ATable column definitions.

Fields are excluded when:

- `hidden: true` — field should not be visible in any view

- no `component` — non-scalar entry (nested table or fieldset), no column equivalent

`fieldname` is renamed to `name`; `hidden` is stripped. All other `ColumnSchema` properties spread through automatically.

For link fields (those carrying `doctype`) without an explicit `cellComponent`:

- `linkDoctype` is set from the field's `doctype` property, the doctype a cell resolves the link's text from.

- A synchronous `format` function is added (unless the field already has one) that handles both bare ID strings and pre-resolved `{ id, displayText }` objects.

For quantity fields — those whose `component` carries the `'quantity'` category — without an explicit `format`, a synchronous `format` is added that renders the `{ qty, uom, stockUom }` value (see `QuantityValue` in `@stonecrop/aform`), omitting the UOM when it matches `stockUom`.

For currency fields — those whose `component` carries the `'currency'` category — without an explicit `format`, a synchronous `format` is added that renders the `{ amount, currency }` value (see `CurrencyValue` in `@stonecrop/aform`) with `Intl` currency formatting when possible.

**Signature:**

```typescript
export declare function schemaToColumns(schema: ColumnSchema[]): TableColumn[];
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| schema | `ColumnSchema[]` |  |

### tableTuplePickerModalComponent

The tuple picker a column opens: the currency picker for a currency column, the quantity picker for any other.

**Signature:**

```typescript
export declare function tableTuplePickerModalComponent(columnComponent: string | undefined): string;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| columnComponent | `string \| undefined` |  |

### useTablePagination

Window rows after filter/sort, and optionally walk `GetRecordsOptions` for the next page. Pagination is not a filter — pass already-filtered rows.

**Signature:**

```typescript
export declare function useTablePagination(options: UseTablePaginationOptions): TablePagination;
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| options | `UseTablePaginationOptions` |  |

## Interfaces

### BaseTableConfig

Base table configuration properties shared across all view types.

**Definition:**

```typescript
export interface BaseTableConfig {
  addable?: boolean;
  clickable?: boolean;
  fullWidth?: boolean;
  pageSize?: number;
  rowActions?: RowActionsConfig;
  zebra?: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| addable? | `boolean` | Whether the host lets this table take a new row. When true, the table offers an "Add row" control that adds a row at the end and emits `row:add`: in the empty-state row while the table has no rows, and below the rows once it has some (on the last page, while no filters are set). Set it from the host's workflow and permissions; the table never infers it. |
| clickable? | `boolean` | When true, rows show a pointer cursor and a hover highlight, signalling they are clickable. Emits `row:click` on every row click. |
| fullWidth? | `boolean` | Control whether the table should be allowed to use the full width of its container. |
| pageSize? | `number` | When set, slice the held rows into in-memory windows of this size. Omit to show the whole held list as one window (server paging uses the backend cap). |
| rowActions? | `RowActionsConfig` | Configuration for row-level actions (add, delete, duplicate, etc.). |
| zebra? | `boolean` | Alternate row backgrounds using `--sc-row-color-zebra-light` and `--sc-row-color-zebra-dark`. Off by default so cells match the field surface. |

### BasicTableConfig

Table configuration for basic view types (uncounted, list, list-expansion).

**Definition:**

```typescript
export interface BasicTableConfig {
  view?: 'uncounted' | 'list' | 'list-expansion';
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| view? | `'uncounted' \| 'list' \| 'list-expansion'` | The type of view to display the table in. |

### CellContext

Table cell context definition.

**Definition:**

```typescript
export interface CellContext {
  column: TableColumn;
  row: TableRow;
  table: {
        [key: string]: any;
    };
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| column | `TableColumn` | The column object for the current cell. |
| row | `TableRow` | The row object for the current cell. |
| table | `{ [key: string]: any; }` | The table object for the current cell. |

### ConnectionHandle

Connection handle information for gantt bar connections.

**Definition:**

```typescript
export interface ConnectionHandle {
  barId: string;
  colIndex: number;
  id: string;
  position: {
        x: ShallowRef<number>;
        y: ShallowRef<number>;
    };
  rowIndex: number;
  side: 'left' | 'right';
  visible: Ref<boolean>;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| barId | `string` | Reference to the gantt bar this handle belongs to. |
| colIndex | `number` | The column index of the gantt bar this handle belongs to. |
| id | `string` | Unique identifier for the connection handle. |
| position | `{ x: ShallowRef<number>; y: ShallowRef<number>; }` | The position of the connection handle. |
| rowIndex | `number` | The row index of the gantt bar this handle belongs to. |
| side | `'left' \| 'right'` | The side of the gantt bar where this handle is located. |
| visible | `Ref<boolean>` | Whether the handle is currently visible (on hover). |

### ConnectionPath

Connection path between two gantt bars.

**Definition:**

```typescript
export interface ConnectionPath {
  from: {
        barId: string;
        side: 'left' | 'right';
    };
  id: string;
  label?: string;
  style?: {
        color?: string;
        width?: number;
    };
  to: {
        barId: string;
        side: 'left' | 'right';
    };
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| from | `{ barId: string; side: 'left' \| 'right'; }` | The source connection handle. |
| id | `string` | Unique identifier for the connection path. |
| label? | `string` | Optional label for the connection. |
| style? | `{ color?: string; width?: number; }` | Optional styling for the connection path. |
| to | `{ barId: string; side: 'left' \| 'right'; }` | The target connection handle. |

### FilterState

Represents the state of a single filter

**Definition:**

```typescript
export interface FilterState {
  endValue?: any;
  startValue?: any;
  value: any;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| endValue? | `any` | End value for date range filters |
| startValue? | `any` | Start value for date range filters |
| value | `any` | The main filter value |

### GanttBarInfo

Gantt bar information for VueFlow integration.

**Definition:**

```typescript
export interface GanttBarInfo {
  colIndex: number;
  color: Ref<string>;
  endIndex: Ref<number>;
  id: string;
  label?: string;
  position: {
        x: ShallowRef<number>;
        y: ShallowRef<number>;
    };
  rowIndex: number;
  startIndex: Ref<number>;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| colIndex | `number` | The primary column index of the gantt bar (typically the start index). |
| color | `Ref<string>` | Color of the gantt bar. |
| endIndex | `Ref<number>` | Ending column index of the gantt bar. |
| id | `string` | Unique identifier for the gantt bar. |
| label? | `string` | Display label for the gantt bar. |
| position | `{ x: ShallowRef<number>; y: ShallowRef<number>; }` | The position of the gantt bar in the ATable component. |
| rowIndex | `number` | The row index of the gantt bar. |
| startIndex | `Ref<number>` | Starting column index of the gantt bar. |

### GanttOptions

Gantt chart options for table rows.

**Definition:**

```typescript
export interface GanttOptions {
  color?: string;
  colspan?: number;
  endIndex?: number;
  startIndex?: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| color? | `string` | The color to be applied to the row's gantt bar. |
| colspan? | `number` | The length of the gantt bar in columns. Useful when only the start index is provided. If colspan and endIndex are not provided, the bar will stretch to the end of the table. |
| endIndex? | `number` | The ending column index for the gantt bar. If endIndex and colspan are not provided, the bar will stretch to the end of the table. |
| startIndex? | `number` | The starting column index for the gantt bar. |

### GanttTableConfig

Table configuration for gantt view types.

**Definition:**

```typescript
export interface GanttTableConfig {
  dependencyGraph?: boolean;
  view: 'gantt';
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| dependencyGraph? | `boolean` | Control whether dependency graph connections should be enabled for Gantt views. When false, connection handles and dependency lines will be hidden. |
| view | `'gantt'` | The type of view to display the table in. |

### RowActionOptions

Options for configuring individual row actions.

**Definition:**

```typescript
export interface RowActionOptions {
  disabled?: (rowIndex: number, store: TableStore) => boolean;
  enabled?: boolean;
  handler?: (rowIndex: number, store: TableStore) => void | boolean;
  icon?: string;
  label?: string;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| disabled? | `(rowIndex: number, store: TableStore) => boolean` | Per-row predicate to disable this action for specific rows (e.g. a lock-aware delete, or move-up on the first row). Returns true to render the action disabled. Evaluated reactively against the store, so it updates as rows change. |
| enabled? | `boolean` | Whether the action is enabled. |
| handler? | `(rowIndex: number, store: TableStore) => void \| boolean` | Custom handler for the action. Return false to prevent the default behavior. |
| icon? | `string` | Custom icon override (raw SVG string). |
| label? | `string` | Custom label for the action (used in dropdown mode). |

### RowActionsConfig

Configuration for row-level actions (add, delete, duplicate, etc.).

**Definition:**

```typescript
export interface RowActionsConfig {
  actions?: {
        open?: boolean | RowActionOptions;
        add?: boolean | RowActionOptions;
        addChild?: boolean | RowActionOptions;
        addSibling?: boolean | RowActionOptions;
        delete?: boolean | RowActionOptions;
        duplicate?: boolean | RowActionOptions;
        insertAbove?: boolean | RowActionOptions;
        insertBelow?: boolean | RowActionOptions;
        move?: boolean | RowActionOptions;
        moveUp?: boolean | RowActionOptions;
        moveDown?: boolean | RowActionOptions;
    };
  dropdownThreshold?: number;
  enabled: boolean;
  forceDropdown?: boolean;
  position?: 'before-index' | 'after-index' | 'end';
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| actions? | `{ open?: boolean \| RowActionOptions; add?: boolean \| RowActionOptions; addChild?: boolean \| RowActionOptions; addSibling?: boolean \| RowActionOptions; delete?: boolean \| RowActionOptions; duplicate?: boolean \| RowActionOptions; insertAbove?: boolean \| RowActionOptions; insertBelow?: boolean \| RowActionOptions; move?: boolean \| RowActionOptions; moveUp?: boolean \| RowActionOptions; moveDown?: boolean \| RowActionOptions; }` | Configuration for individual actions. Set to true to enable with defaults, false to disable, or provide RowActionOptions for custom configuration. |
| dropdownThreshold? | `number` | Pixel width threshold at which to switch from icons to dropdown mode. Set to 0 to always use icons, or a large number to always use dropdown. |
| enabled | `boolean` | Whether row actions are enabled. |
| forceDropdown? | `boolean` | Force dropdown mode regardless of available width. |
| position? | `'before-index' \| 'after-index' \| 'end'` | Position of the row actions column relative to the index column. |

### RowAddEvent

Event payload for row:add event.

**Definition:**

```typescript
export interface RowAddEvent {
  row: TableRow;
  rowIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| row | `TableRow` | The data for the newly added row. |
| rowIndex | `number` | The index of the newly added row. |

### RowClickEvent

Event payload for row:click and row:open events.

**Definition:**

```typescript
export interface RowClickEvent {
  event?: MouseEvent;
  row: TableRow;
  rowIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| event? | `MouseEvent` | The originating DOM MouseEvent. Present for all real user interactions. Inspect `event.ctrlKey` / `event.metaKey` for new-tab navigation, `event.button === 1` for middle-click, etc. |
| row | `TableRow` | The data of the clicked row. |
| rowIndex | `number` | The index of the clicked row. |

### RowDeleteEvent

Event payload for row:delete event.

**Definition:**

```typescript
export interface RowDeleteEvent {
  row: TableRow;
  rowIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| row | `TableRow` | The data of the deleted row. |
| rowIndex | `number` | The index of the deleted row (before deletion). |

### RowDuplicateEvent

Event payload for row:duplicate event.

**Definition:**

```typescript
export interface RowDuplicateEvent {
  newIndex: number;
  row: TableRow;
  sourceIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| newIndex | `number` | The index of the newly created duplicate row. |
| row | `TableRow` | The data of the newly created duplicate row. |
| sourceIndex | `number` | The index of the original row that was duplicated. |

### RowInsertEvent

Event payload for row:insert-above, row:insert-below, row:add-child and row:add-sibling events.

**Definition:**

```typescript
export interface RowInsertEvent {
  newIndex: number;
  row: TableRow;
  targetIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| newIndex | `number` | The index at which the new row was inserted. |
| row | `TableRow` | The data of the newly inserted row. |
| targetIndex | `number` | The index of the reference row relative to which the new row was inserted. |

### RowMoveEvent

Event payload for row:move event.

**Definition:**

```typescript
export interface RowMoveEvent {
  fromIndex: number;
  toIndex: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| fromIndex | `number` | The index the row was moved from. |
| toIndex | `number` | The index the row was moved to. |

### TableColumn

Runtime column definition for ATable.

Extends `ColumnSchema` from `@stonecrop/schema` — all authoring properties (`label`, `component`, `width`, `pinned`, filter config, cell/modal component names, etc.) are inherited. The overrides below widen three properties for runtime use (live functions, broader alignment values) and add two runtime-only additions (`mask`, `originalIndex`).

Schema-based callers should author columns as `ColumnSchema[]` (using `fieldname`) and pass them via ATable's `:schema` prop — `TableColumn` is the internal runtime type and callers working from a doctype schema never need to construct it directly.

**Definition:**

```typescript
export interface TableColumn {
  format?: string | ((value: any, context: CellContext) => string | BadgeDescriptor);
  linkDoctype?: string;
  mask?: (value: any) => any;
  modalComponent?: string | ((context: CellContext) => string);
  name: string;
  originalIndex?: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| format? | `string \| ((value: any, context: CellContext) => string \| BadgeDescriptor)` | Widens `ColumnSchema.format` (string-only) to also accept a live function at runtime. Serialized string functions are deserialized by the table store's `getFormattedValue`. May return a plain string, HTML, or a `BadgeDescriptor`. |
| linkDoctype? | `string` | For link columns (those carrying `doctype`): the target doctype slug, which display text for bare ID values is looked up in. Set from the field's `doctype` property. |
| mask? | `(value: any) => any` | Input mask applied to the cell value before display. Accepts a live function only — masks cannot be serialized to JSON so they are absent from `ColumnSchema`. |
| modalComponent? | `string \| ((context: CellContext) => string)` | Widens `ColumnSchema.modalComponent` (string-only) to also accept a factory function. When a function is provided it receives the cell context (`row`, the current cell's row object; `column`, its column object; and `table`, the table object) and returns the component name. |
| name | `string` | Runtime column key. Corresponds to `fieldname` in `ColumnSchema`; populated by `schemaToColumns`. |
| originalIndex? | `number` | Runtime Gantt column index (excluding pinned columns). Set automatically during Gantt table rendering. |

### TableDisplay

Table display definition.

**Definition:**

```typescript
export interface TableDisplay {
  childrenOpen?: boolean;
  expanded?: boolean;
  indent?: number;
  isParent?: boolean;
  isRoot?: boolean;
  open?: boolean;
  parent?: number;
  rowModified?: boolean;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| childrenOpen? | `boolean` | Indicates whether a row node's child nodes are open or closed. Only applicable for tree views. |
| expanded? | `boolean` | Indicates whether a row node is expanded or collapsed. Only applicable for list-expansion views. |
| indent? | `number` | The row's `indent`: how far, in `ch`, the content of its first cell is moved in, in every view. |
| isParent? | `boolean` | Indicates whether a row node is a parent node. This is evaluated automatically while rendering the table. Only applicable for tree views. |
| isRoot? | `boolean` | Indicates whether a row node is a root node. This is evaluated automatically while rendering the table. Only applicable for tree views. |
| open? | `boolean` | Indicates whether a row node is visible. This is evaluated automatically while rendering the table. Only applicable for tree views. |
| parent? | `number` | The HTML parent element for the row node. This is evaluated automatically while rendering the table. Only applicable for tree and gantt views. |
| rowModified? | `boolean` | Indicates whether a row node has been modified. This is evaluated automatically when a cell is edited. |

### TableModal

Cell-attached overlay state (date picker, tuple pickers, etc.) rendered in `ACellShell`.

**Definition:**

```typescript
export interface TableModal {
  bottom?: number;
  cell?: HTMLTableCellElement | null;
  colIndex?: number;
  component?: string;
  componentProps?: Record<string, any>;
  height?: number;
  left?: number;
  parent?: HTMLElement;
  rowIndex?: number;
  visible?: boolean;
  width?: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| bottom? | `number` | Anchor cell bottom edge in viewport pixels when the shell was opened. Unset while hidden. |
| cell? | `HTMLTableCellElement \| null` | The HTML cell element that the modal is currently being displayed for. The field is unset when the modal is not being displayed. |
| colIndex? | `number` | The index of the column that the modal is currently being displayed for. The field is unset when the modal is not being displayed. |
| component? | `string` | The component to use to render the modal. If not provided, the table will try to use the column's `modalComponent` property, if set. If that is not set, the table will not display a modal. |
| componentProps? | `Record<string, any>` | Additional properties to pass to the table's modal component. |
| height? | `number` | Anchor cell height in pixels when the shell was opened. Unset while hidden. |
| left? | `number` | Anchor cell left edge in viewport pixels when the shell was opened. Unset while hidden. |
| parent? | `HTMLElement` | The HTML parent element that the modal is currently being displayed for. The field is unset when the modal is not being displayed. |
| rowIndex? | `number` | The index of the row that the modal is currently being displayed for. The field is unset when the modal is not being displayed. |
| visible? | `boolean` | Indicates whether the cell shell is currently visible. |
| width? | `number` | Anchor cell width in pixels when the shell was opened. Unset while hidden. |

### TableModalProps

Table modal component props definition.

**Definition:**

```typescript
export interface TableModalProps {
  colIndex: number;
  rowIndex: number;
  store: TableStore;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| colIndex | `number` | The index of the column that the modal is currently being displayed for. |
| rowIndex | `number` | The index of the row that the modal is currently being displayed for. |
| store | `TableStore` | The store for managing the current table's state. |

### TablePagination

Pagination state and controls returned by `useTablePagination`.

**Definition:**

```typescript
export interface TablePagination {
  error: Ref<Error | null>;
  firstPageFailed: Ref<boolean>;
  hasEverHadMore: Ref<boolean>;
  hasLocalNext: Ref<boolean>;
  hasMore: Ref<boolean>;
  hasNext: Ref<boolean>;
  hasPrev: Ref<boolean>;
  loadedCount: Ref<number>;
  loading: Ref<boolean>;
  next: () => Promise<void>;
  prev: () => void;
  retry: () => Promise<void>;
  showFooter: Ref<boolean>;
  visibleRows: Ref<FilteredTableRow[]>;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| error | `Ref<Error \| null>` | Why the last server read failed; null once a read succeeds. |
| firstPageFailed | `Ref<boolean>` | Whether the failed read was the first page, so the held rows are not its answer. |
| hasEverHadMore | `Ref<boolean>` | True once the server reported a further page existed (multi-page fetch). |
| hasLocalNext | `Ref<boolean>` | Whether another in-memory window exists before asking the server. |
| hasMore | `Ref<boolean>` | Whether the server reported more records beyond what has been fetched. |
| hasNext | `Ref<boolean>` |  |
| hasPrev | `Ref<boolean>` |  |
| loadedCount | `Ref<number>` | Rows currently held, for a completion summary: `heldCount` when given, otherwise the rows after filtering. |
| loading | `Ref<boolean>` |  |
| next | `() => Promise<void>` |  |
| prev | `() => void` |  |
| retry | `() => Promise<void>` | Reads the first page again after it failed. |
| showFooter | `Ref<boolean>` | Whether footer chrome should render. |
| visibleRows | `Ref<FilteredTableRow[]>` |  |

### TableRow

Table row definition.

**Definition:**

```typescript
export interface TableRow {
  gantt?: GanttOptions;
  indent?: number;
  parent?: number;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| gantt? | `GanttOptions` | The options to use when rendering the row as a Gantt table. |
| indent? | `number` | How far, in `ch`, the content of the row's first cell is moved in. Every view draws it; an app sets it larger per level in a tree to show depth. |
| parent? | `number` | The HTML parent element for the row node. This is evaluated automatically while rendering the table. Only applicable for tree and gantt views. |

### TableStore

One table's store, as `createTableStore` makes it. An interface rather than an alias, so a component's declaration and docs name it instead of writing out the store's whole type, which refers to itself.

**Definition:**

```typescript
export interface TableStore {
}
```

### TreeGanttTableConfig

Table configuration for tree-gantt view types.

**Definition:**

```typescript
export interface TreeGanttTableConfig {
  defaultTreeExpansion?: 'root' | 'branch' | 'leaf';
  dependencyGraph?: boolean;
  view: 'tree-gantt';
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| defaultTreeExpansion? | `'root' \| 'branch' \| 'leaf'` | `branch` (Shows minimal tree to display all gantt nodes. Expands only the necessary paths to gantt nodes, stops at gantt nodes with no gantt descendants), `leaf` (All nodes are visible (fully expanded)) |
| dependencyGraph? | `boolean` | Control whether dependency graph connections should be enabled for Gantt views. When false, connection handles and dependency lines will be hidden. |
| view | `'tree-gantt'` | The type of view to display the table in. |

### TreeTableConfig

Table configuration for tree view types.

**Definition:**

```typescript
export interface TreeTableConfig {
  defaultTreeExpansion?: 'root' | 'branch' | 'leaf';
  view: 'tree';
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| defaultTreeExpansion? | `'root' \| 'branch' \| 'leaf'` | `branch` (Shows minimal tree to display all gantt nodes. Expands only the necessary paths to gantt nodes, stops at gantt nodes with no gantt descendants), `leaf` (All nodes are visible (fully expanded)) |
| view | `'tree'` | The type of view to display the table in. |

### UseTablePaginationOptions

Options for `useTablePagination`.

**Definition:**

```typescript
export interface UseTablePaginationOptions {
  getRecords?: (options?: GetRecordsOptions) => Promise<GetRecordsResult>;
  heldCount?: MaybeRefOrGetter<number | undefined>;
  pageSize?: MaybeRefOrGetter<number | undefined>;
  rows: MaybeRefOrGetter<FilteredTableRow[]>;
  sourceKey?: MaybeRefOrGetter<string | undefined>;
}
```

**Properties:**

| Property | Type | Description |
|----------|------|-------------|
| getRecords? | `(options?: GetRecordsOptions) => Promise<GetRecordsResult>` | Fetch the next server page. Typed from schema so ATable need not import Stonecrop. |
| heldCount? | `MaybeRefOrGetter<number \| undefined>` | How many rows are held before filtering. Omit to count `rows`. |
| pageSize? | `MaybeRefOrGetter<number \| undefined>` | When set, slice the held rows into windows of this size. Omit to show the whole held list. |
| rows | `MaybeRefOrGetter<FilteredTableRow[]>` | Rows after filter and sort — pagination is a window over this list, not part of filtering. |
| sourceKey? | `MaybeRefOrGetter<string \| undefined>` | When this changes, refetch from offset 0. |

## Type Aliases

### CellOverlayPositionInput

Input to `computeCellOverlayStyle`.

**Definition:**

```typescript
export type CellOverlayPositionInput = {
    cell: HTMLElement;
    overlayWidth: number;
    minWidth?: number;
};
```

### CellShellBounds

Pixel bounds snapshot passed to `createTableStore`'s `openCellShell`.

**Definition:**

```typescript
export type CellShellBounds = {
    left: number;
    bottom: number;
    width: number;
    height: number;
};
```

### ConnectionEvent

Connection event for handling connection creation/deletion.

**Definition:**

```typescript
export type ConnectionEvent = {
    type: 'create' | 'delete';
    connection: ConnectionPath;
};
```

### FilteredTableRow

A table row after filter/sort, with its index in the held row list.

**Definition:**

```typescript
export type FilteredTableRow = TableRow & {
    originalIndex: number;
};
```

### FilterStateRecord

Record mapping column indices to their filter states

**Definition:**

```typescript
export type FilterStateRecord = Record<number, FilterState>;
```

### GanttDragEvent

Gantt table drag event definition.

**Definition:**

```typescript
export type GanttDragEvent = {
    rowIndex: number;
    colIndex: number;
    delta: number;
} & ({
    type: 'bar';
    oldStart: number;
    oldEnd: number;
    newStart: number;
    newEnd: number;
    colspan: number;
} | {
    type: 'resize';
    edge: 'start';
    oldStart: number;
    newStart: number;
    end: number;
    oldColspan: number;
    newColspan: number;
} | {
    type: 'resize';
    edge: 'end';
    oldEnd: number;
    newEnd: number;
    start: number;
    oldColspan: number;
    newColspan: number;
});
```

### RowActionType

Row action type identifiers. A tree table offers `addChild` and `addSibling` in place of `add`, `insertAbove`, `insertBelow`, `moveUp` and `moveDown`, and no other table offers them.

**Definition:**

```typescript
export type RowActionType = 'open' | 'add' | 'addChild' | 'addSibling' | 'delete' | 'duplicate' | 'insertAbove' | 'insertBelow' | 'move' | 'moveUp' | 'moveDown';
```

### TableConfig

Table configuration definition using discriminated unions for type safety.

**Definition:**

```typescript
export type TableConfig = BasicTableConfig | TreeTableConfig | GanttTableConfig | TreeGanttTableConfig;
```

## Variables

### ACell

**Type:**

```typescript
export const ACell: typeof __VLS_export
```

### ACellShell

**Type:**

```typescript
export const ACellShell: typeof __VLS_export
```

### actionIcons

Map of action types to their default icons.

**Type:**

```typescript
export const actionIcons: Record<string, string>
```

### AddIcon

Raw SVG for the add-row action.

**Type:**

```typescript
export const AddIcon: string
```

### AGanttCell

**Type:**

```typescript
export const AGanttCell: typeof __VLS_export
```

### ARow

**Type:**

```typescript
export const ARow: typeof __VLS_export
```

### ARowActions

**Type:**

```typescript
export const ARowActions: typeof __VLS_export
```

### ATable

**Type:**

```typescript
export const ATable: typeof __VLS_export
```

### ATableEmptyRow

**Type:**

```typescript
export const ATableEmptyRow: typeof __VLS_export
```

### ATableHeader

**Type:**

```typescript
export const ATableHeader: typeof __VLS_export
```

### ATableLoading

**Type:**

```typescript
export const ATableLoading: typeof __VLS_export
```

### ATableLoadingBar

**Type:**

```typescript
export const ATableLoadingBar: typeof __VLS_export
```

### ATableModal

**Type:**

```typescript
export const ATableModal: typeof __VLS_export
```

### ATablePaginationFooter

**Type:**

```typescript
export const ATablePaginationFooter: typeof __VLS_export
```

### DeleteIcon

Raw SVG for the delete-row action.

**Type:**

```typescript
export const DeleteIcon: string
```

### DuplicateIcon

Raw SVG for the duplicate-row action.

**Type:**

```typescript
export const DuplicateIcon: string
```

### InsertAboveIcon

Raw SVG for the insert-above action.

**Type:**

```typescript
export const InsertAboveIcon: string
```

### InsertBelowIcon

Raw SVG for the insert-below action.

**Type:**

```typescript
export const InsertBelowIcon: string
```

### MoveIcon

Raw SVG for the move action.

**Type:**

```typescript
export const MoveIcon: string
```

### OpenIcon

Raw SVG for the open-record action.

**Type:**

```typescript
export const OpenIcon: string
```

### TABLE_TUPLE_CURRENCY_PICKER

Modal body for table currency tuple pickers.

**Type:**

```typescript
export const TABLE_TUPLE_CURRENCY_PICKER: 
```

### TABLE_TUPLE_QUANTITY_PICKER

Modal body for table quantity tuple UOM pickers.

**Type:**

```typescript
export const TABLE_TUPLE_QUANTITY_PICKER: 
```

