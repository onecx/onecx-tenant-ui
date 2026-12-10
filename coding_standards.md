# Coding Standards — onecx-tenant-ui

In this project, the main business topic is tenant management.

## Architecture

```text
src/app/
  app.module.ts                 # Root application module
  app.component.ts              # Root standalone component
  app-entrypoint.component.ts   # Standalone entrypoint
  onecx-tenant.remote.module.ts # Module Federation remote bootstrap
  tenant/
    tenant.module.ts            # Feature module and NgRx feature setup
    tenant.routes.ts            # Tenant routes
    tenant-search/              # Search page, NgRx state, effects and harness
    tenant-detail/              # Tenant detail/create/update dialog
    tenant-intern/              # Internal tenant metadata
  shared/
    components/                 # Shared reusable components
    generated/                  # ⚠️ Auto-generated API layer; do not edit
    utils/                      # Shared utility functions
src/assets/
  api/                          # OpenAPI definition used by apigen
  i18n/                         # Tenant translations
src/environments/
```

## Generated API layer

The contents of `src/app/shared/generated/` are generated from `src/assets/api/openapi-bff.yaml`. Do not edit generated files directly. Change the API specification or generation configuration, then run `npm run apigen`.

## Code style

The project uses Prettier and ESLint with the flat config in `eslint.config.mjs`.

- Component selectors use the `app-` prefix and kebab-case: `app-tenant-search`.
- Directive selectors use the `app` prefix and camelCase.
- Standalone components are used for application components.
- `ChangeDetectionStrategy.OnPush` is mandatory for components.
- Dependency injection uses `inject()` unless an external OneCX dialog interface requires constructor state.
- `@typescript-eslint/no-explicit-any` is disabled, but prefer a precise type or a narrow interface where practical.
- English is used for comments, documentation and test names.

### Import order

Keep imports in this order:

1. Angular
2. RxJS interop
3. RxJS
4. Third-party packages
5. OneCX packages
6. Local application imports

Separate every section with a blank line. Combine imports from the same module and keep names alphabetically ordered.

## HTML and accessibility

Every interactive element, including `p-button`, `input`, links and controls, must have an `id`, `[ariaLabel]` and `[pTooltip]` where applicable.

Tenant element IDs use the `tm_` prefix. Follow the existing structure:

- search: `tm_search_<area>`
- detail: `tm_detail_<area>`
- tabs: `tm_tab_<name>`
- internal metadata: `tm_detail_item_<name>`
- calculated row values: `[id]="'tm_search_data_list_row_' + i"`

```html
<p-button
  id="tm_search_action_export"
  [ariaLabel]="'TENANT_SEARCH.ACTIONS.EXPORT.TOOLTIP' | translate"
  [pTooltip]="'TENANT_SEARCH.ACTIONS.EXPORT.TOOLTIP' | translate"
  (onClick)="onExportItems()"
/>
```

Do not hard-code user-visible text. Use i18n keys and the portal translation pipeline.

## Angular patterns

- Use `@if`, `@for` and `@switch` in templates.
- Do not add `NgIf`, `NgForOf`, `NgSwitch` or `NgModule` solely for application components.
- Bind signal values directly, for example `[prop]="visible()"`.
- Convert observables to signals with `toSignal()` where template binding benefits from signals.
- Writable state is `signal<T>(...)` and derived state is `computed(...)`; mark both `readonly`.
- `computed()` must stay pure and must not write signals or access the DOM.
- Use `takeUntilDestroyed()` or Angular-native cleanup for subscriptions that must be destroyed.
- Single-emission HTTP calls may use `.subscribe()`; cancellable HTTP pipelines should use `Subject` plus `switchMap`.
- Use `Subject` for internal event streams. `EventEmitter` is reserved for `@Output()` or an external OneCX API contract.

### Existing API compatibility

The codebase still contains `@Input()`, `@Output()` and `@ViewChild()` decorators. Until a dedicated signals migration is approved, match the existing style in the file being changed.

Remote components and OneCX dialog implementations keep the decorator and interface contract required by their framework APIs.

## NgRx patterns

Tenant state follows the existing feature structure:

- actions: `tenant-search.actions.ts`
- state: `tenant-search.state.ts`
- reducers: `tenant-search.reducers.ts`
- selectors: `tenant-search.selectors.ts`
- effects: `tenant-search.effects.ts`
- view model: `tenant-search.viewmodel.ts`
- parameters and schemas: `tenant-search.parameters.ts`

Dispatch typed actions for state changes. Keep asynchronous API orchestration in effects and derive component-facing state through selectors and view models.

## OneCX patterns

- Use `PortalMessageService` for user-visible messages.
- Do not import `ToastModule` or place a toast outlet in application templates.
- Use `PortalDialogService` and the OneCX dialog interfaces for tenant detail dialogs.
- Use existing OneCX providers and mocks instead of replacing framework services with custom implementations.
- Verify public APIs against the installed `@onecx/*` packages before changing imports or component inputs.

## Testing patterns with Jest

The testing framework is Jest, not Karma or Jasmine.

- Use `TestBed.createComponent()`; do not use shallow rendering or `NO_ERRORS_SCHEMA`.
- Do not replace component templates with `overrideComponent({ set: { template: '' } })`.
- Set signal inputs with `fixture.componentRef.setInput()` and trigger changes with `fixture.detectChanges()`.
- One behaviour per `it()` block.
- Name tests `should <behaviour> when <condition>`.
- Mock services with typed objects containing `jest.fn()` or a typed `{ provide: X, useValue: mockObj }` provider.
- Verify that a public method or signal exists before adding a test for it.
- Reset mocks and restore spies in each test fixture lifecycle.

### Standard TestBed setup

```typescript
describe('TenantSearchComponent', () => {
  let component: TenantSearchComponent
  let fixture: ComponentFixture<TenantSearchComponent>

  function initTestComponent(): void {
    fixture = TestBed.createComponent(TenantSearchComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  }

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TenantSearchComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateTestingService({
          de: require('src/assets/i18n/de.json'),
          en: require('src/assets/i18n/en.json')
        }),
        provideMockStore({ initialState: { tenant: { search: initialState } } })
      ]
    }).compileComponents()
  }))

  beforeEach(() => initTestComponent())

  it('should create the component', () => {
    expect(component).toBeTruthy()
  })
})
```

### JSDOM setup

Global browser polyfills belong in `setup-jest.ts`, not in individual spec files:

- `ResizeObserver`
- `matchMedia`
- `postMessage`
- `HTMLElement.prototype.ariaLabel`

Do not repeat `Object.defineProperty(window, 'matchMedia', ...)` or `jest.spyOn(globalThis, 'postMessage')` in specs. One shared setup makes the behaviour consistent for every suite.

## Component harnesses

Use existing ComponentHarness classes for component interactions when available. Search for `*.harness.ts` and use `TestbedHarnessEnvironment.harnessForFixture()` before adding direct DOM queries.
