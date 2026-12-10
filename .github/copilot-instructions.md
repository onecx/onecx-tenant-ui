# Coding Standards

All code changes and architectural decisions must strictly adhere to [coding_standards.md](../coding_standards.md).

## Project overview

Angular 20 micro-frontend with **standalone components**, **OnPush change detection** and **NgRx** state management.

Testing framework: **Jest** — do not replace it with Karma or Jasmine and do not add Karma/Jasmine dependencies.

Linting uses the ESLint **flat config** (`eslint.config.mjs`).

## Before changing code

- Read `package.json` and `project.json` before changing code.
- Follow the existing project style precisely.
- Remove unused imports. Before removing a module import, verify that it is not used in the template or public API.
- After changing a component, check the component, template, spec, harness and every usage of the public API.
- Explain breaking changes before modifying code.
- Use English for comments and documentation.

### Import section order

```text
Angular (@angular/core, @angular/common, @angular/forms, ...)
RxJS interop (@angular/core/rxjs-interop)
RxJS (rxjs, rxjs/operators)
Third-party (primeng/*, ngx-translate/*, zod, ...)
OneCX (@onecx/*)
Local (src/app/*)
```

Separate sections with a blank line. Combine imports from the same module and keep them alphabetically ordered.

## Angular 20 patterns

### Components

- Components are standalone; set `standalone: true` explicitly.
- Always use `ChangeDetectionStrategy.OnPush`.
- Use `inject()` for dependency injection instead of constructor parameters.
- Do not add `NgIf`, `NgForOf`, `NgSwitch`, `CommonModule` or `BrowserModule` when a standalone component can use Angular control flow or specific pipes/imports.

### Component API

| Existing decorator | Modern equivalent |
| --- | --- |
| `@Input()` | `input<T>()` / `input.required<T>()` |
| `@Output() EventEmitter` | `output<T>()` |
| `@Input()` + `@Output()` | `model<T>()` / `model.required<T>()` |
| `@ViewChild()` | `viewChild<T>()` |
| `@ViewChildren()` | `viewChildren<T>()` |
| `@ContentChildren()` | `contentChildren<T>()` |

The existing tenant code still uses decorators and constructor state in dialog and remote-compatible components. Match the style of the file being changed until a dedicated API migration is requested.

OneCX remote or dialog interfaces that explicitly require `@Input()` or `@ViewChild()` keep that contract.

### Signals

- Writable state: `public readonly name = signal<T>(initialValue)`.
- Derived state: `public readonly name = computed(() => ...)`.
- `computed()` must be pure: no side effects, no signal writes and no DOM access.
- React to signal changes with `effect()` in the constructor only when an explicit side effect is needed.
- Convert observables to signals with `toSignal()` from `@angular/core/rxjs-interop`.
- Do not migrate the app to zoneless change detection.

### NgRx

- Dispatch typed actions for search, dialog and view-state changes.
- Keep API calls and dialog orchestration in effects.
- Derive component state through selectors and view models.
- Keep the existing `tenant-search` structure: actions, state, reducer, selectors, effects and view-model files.
- Use typed zod schemas in `tenant-search.parameters.ts` for criteria parsing.

### Observables

- Prefer `toSignal()` over `async` pipe for observable-to-template binding when a signal is appropriate.
- Use `takeUntilDestroyed(this.destroyRef)` for subscriptions that must be cleaned up.
- Do not use `@UntilDestroy()` or manual `Subscription` variables.
- Use `Subject` plus `switchMap` for cancellable HTTP calls.
- Use `EventEmitter` only for `@Output()` or an external OneCX API contract.

### Templates

- Use `@if`, `@for` and `@switch`; do not add `*ngIf`, `*ngFor` or `*ngSwitch`.
- Extract conditions with more than one operand into named `computed()` signals.
- Bind signal values directly: `[prop]="mySignal()"`.
- Every interactive element should include an `id`, `[ariaLabel]` and `[pTooltip]` where applicable.
- Use the tenant ID convention: `tm_...`; calculated row IDs use `[id]` bindings.

### Notifications

- Use `PortalMessageService` from `@onecx/angular-integration-interface` for user-visible messages.
- Do not import `ToastModule` or place `<p-toast>` in templates.

## PrimeNG and JSDOM polyfills

- The project uses PrimeNG 20 and Angular 20 patterns.
- JSDOM browser globals are configured centrally in `setup-jest.ts`.
- Global mocks include `ResizeObserver`, `matchMedia`, `postMessage` and `HTMLElement.prototype.ariaLabel`.
- Do not repeat `matchMedia` or `postMessage` setup in individual spec files.
- The global `matchMedia` mock provides the legacy `addListener`/`removeListener` methods and the modern event methods.

## Testing with Jest

- 100% coverage is required for statements, branches, functions and lines in new or changed code.
- Use `TestBed.createComponent()`; do not use shallow rendering or `NO_ERRORS_SCHEMA`.
- Do not stub templates with `overrideComponent({ set: { template: '' } })`.
- Set signal inputs with `fixture.componentRef.setInput('name', value)`.
- Trigger change detection with `fixture.detectChanges()`.
- Use `jest.fn()`, `jest.spyOn()` and typed mocks.
- Mock services with typed objects containing `jest.fn()` or a typed `{ provide: X, useValue: mockObj }` provider.
- Test one behaviour per `it()` block.
- Name tests `should <behaviour> when <condition>`.
- Verify a method or signal exists before writing a test for it.
- Keep OneCX `TestBed` providers and mocks in the spec instead of introducing custom framework replacement code.

For the complete project conventions, component structure and examples, follow [coding_standards.md](../coding_standards.md).
