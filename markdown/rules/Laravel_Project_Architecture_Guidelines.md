# Laravel Project Architecture, Engineering & Quality Guidelines

> **Purpose:** This document defines mandatory engineering, database,
> backend, frontend, design-system, security, testing, and quality
> standards for building and maintaining this Laravel application with
> an AI coding agent.
>
> **Primary objective:** Build a reliable, maintainable, secure,
> scalable, minimal, modern, and visually consistent application without
> duplicated data, duplicated logic, cross-module regressions, or
> unnecessary complexity.

------------------------------------------------------------------------

## 1. Instructions to the AI Coding Agent

Treat this document as the project's engineering contract.

### 1.1 Before making changes

1.  Inspect the existing repository, framework versions, package
    scripts, architecture, conventions, routes, database schema,
    migrations, models, policies, frontend structure, and tests.
2.  Read the existing project documentation and follow established
    decisions unless they are demonstrably incorrect.
3.  Identify the exact module, pages, components, database entities,
    routes, and user flows affected by the requested change.
4.  Trace dependencies and shared components before editing anything.
5.  Check whether an existing component, service, repository, hook,
    utility, migration pattern, or design token can be reused.
6.  Create a concise implementation plan for non-trivial changes.
    Identify likely regression risks and how they will be tested.
7.  Do not assume a feature exists, a test passed, or an MCP tool is
    available. Verify these facts.

### 1.2 During implementation

-   Make the smallest coherent change that fully solves the requirement.
-   Preserve existing behavior unless the requested change explicitly
    requires modifying it.
-   Do not rewrite unrelated modules or perform opportunistic
    refactoring.
-   Do not duplicate business logic, validation rules, UI components, or
    data.
-   Follow the project's established stack and conventions. Do not
    introduce new dependencies or architectural layers without a clear
    reason.
-   Keep changes modular, readable, testable, and reversible.
-   Do not hide errors, weaken validation, bypass authorization, or
    remove tests to make a build pass.
-   Never claim that a check passed unless it was actually executed and
    its result inspected.

### 1.3 After every change --- mandatory verification

**Every implementation change must be followed by verification using the
configured Playwright MCP server.** This applies to backend changes,
frontend changes, database changes, route changes, permission changes,
styling changes, and shared-component changes.

The agent must:

1.  Run relevant static checks, formatting/lint checks, build checks,
    and automated tests available in the project.
2.  Use the **Playwright MCP server** to open and test the affected page
    or user flow in a real browser.
3.  Check the affected section at relevant responsive breakpoints.
4.  Check related sections and shared layouts for unintended visual or
    functional changes.
5.  Inspect browser console errors, failed network requests, broken
    navigation, runtime errors, and obvious accessibility problems where
    the available MCP tools permit.
6.  Verify the actual result rather than relying only on source-code
    inspection.
7.  Fix discovered regressions and repeat the checks.
8.  Report exactly which commands and Playwright checks were run, what
    passed, what failed, and what could not be tested.

**No change is considered complete until its relevant verification has
been performed.**

If the Playwright MCP server is unavailable, disconnected, or cannot
access the application: - Do not claim Playwright verification passed. -
Report the exact limitation. - Run all other available checks. - Provide
the precise manual or MCP verification steps still required. - Do not
silently substitute a different tool and describe it as Playwright MCP.

For a very small change, use a proportionate test scope, but do not skip
browser verification of the affected behavior.

------------------------------------------------------------------------

## 2. Architecture Principles

Use a **Modular Monolith** as the default architecture unless the actual
project requirements justify another approach.

Follow these principles:

-   Separation of Concerns
-   Single Responsibility Principle
-   SOLID principles
-   DRY (without creating excessive abstractions)
-   KISS
-   Explicit dependencies
-   High cohesion and low coupling
-   Composition over unnecessary inheritance
-   Centralized configuration
-   Consistent error handling
-   Testability and observability
-   Backward compatibility where required

Avoid premature microservices, unnecessary interfaces, excessive
repository/service wrappers, generic frameworks inside the application,
and speculative abstractions.

Architecture should solve real complexity, not create it.

------------------------------------------------------------------------

## 3. Database Design & Data Integrity

### 3.1 Single Source of Truth

The same fact must not be stored in multiple tables without a
documented, justified reason.

-   Identify the authoritative table and column for every business fact.
-   Reference existing records through primary keys and foreign keys.
-   Do not copy names, emails, addresses, status labels, or other
    mutable attributes into unrelated tables merely for convenience.
-   Use relationships and joins to retrieve related data.
-   If a snapshot is genuinely required for historical, legal,
    financial, or audit purposes, document why it must remain unchanged
    when the source record changes.
-   Do not confuse legitimate historical snapshots with accidental data
    duplication.

### 3.2 Normalization and relationships

-   Design schemas with appropriate normalization, generally targeting
    1NF, 2NF, and 3NF where suitable.
-   Use one-to-one, one-to-many, and many-to-many relationships
    correctly.
-   Use pivot tables for many-to-many relationships.
-   Use explicit foreign keys and appropriate delete/update behavior.
-   Add unique constraints for values that must be unique.
-   Use appropriate nullable and non-nullable columns.
-   Select correct data types, lengths, precision, and defaults.
-   Avoid storing multiple independent values in a single text column.
-   Use JSON columns only when the data is genuinely
    flexible/document-shaped and does not require relational constraints
    or frequent relational querying.
-   Avoid polymorphic relationships unless they provide a real benefit
    and their integrity trade-offs are understood.

### 3.3 Integrity, performance, and lifecycle

-   Add indexes based on real query patterns, foreign keys, filtering,
    sorting, and uniqueness requirements.
-   Avoid adding indexes indiscriminately; consider write overhead and
    index selectivity.
-   Prevent N+1 queries through appropriate eager loading.
-   Use database transactions for multi-step operations that must
    succeed or fail together.
-   Enforce important invariants at the database level as well as in
    application logic where appropriate.
-   Use soft deletes only when recovery or retention requirements
    justify them.
-   Define retention, archival, and deletion behavior.
-   Use audit history for important business or security changes.
-   Plan safe migrations, including production data implications and
    rollback strategy.
-   Never modify or delete production data casually.
-   Use factories and seeders for repeatable test and development data.

### 3.4 Database change protocol

Before changing a schema:

1.  Inspect current migrations, models, relationships, constraints, and
    data usage.
2.  Identify every code path using the affected table or column.
3.  Plan backward-compatible migration steps where necessary.
4.  Add or update model relationships, casts, validation, factories,
    seeders, and tests.
5.  Check data migration and rollback implications.
6.  Run migration tests and relevant application tests.
7.  Use Playwright MCP to verify affected user flows end-to-end.

Never rename or remove a column without checking all references,
including queries, resources, exports, jobs, events, and frontend props.

------------------------------------------------------------------------

## 4. Laravel Backend Architecture

Use clear boundaries between HTTP handling, validation, business rules,
and data access.

### 4.1 Recommended responsibilities

  -----------------------------------------------------------------------
  Layer                               Responsibility
  ----------------------------------- -----------------------------------
  Routes                              Declare endpoints and middleware

  Controllers                         Coordinate request and response;
                                      remain thin

  Form Requests                       Validate and authorize request
                                      input where appropriate

  Services / Actions                  Execute business use cases and
                                      business rules

  Repositories                        Encapsulate complex or reusable
                                      data-access operations where useful

  Models                              Represent entities, relationships,
                                      casts, and local model behavior

  Policies / Gates                    Enforce authorization

  DTOs                                Carry structured data across
                                      boundaries when useful

  API Resources                       Shape consistent API responses

  Events / Listeners                  Decouple side effects where
                                      beneficial

  Jobs / Queues                       Handle suitable asynchronous work

  Notifications                       Deliver application notifications

  Exceptions                          Provide consistent error behavior
  -----------------------------------------------------------------------

### 4.2 Repository Pattern

-   Use repositories for meaningful data-access abstraction, complex
    queries, reusable query operations, or when a clear persistence
    boundary is valuable.
-   Define contracts/interfaces when they provide a real benefit, such
    as substitutability or a stable boundary.
-   Keep repository methods focused and intention-revealing.
-   Do not place business workflows in repositories.
-   Do not make repositories duplicate Eloquent functionality without
    value.
-   Avoid creating a repository interface and implementation for every
    trivial model by default.
-   Bind interfaces through Laravel's service container where used.
-   Keep query behavior predictable and testable.

### 4.3 Service Layer

-   Put business use cases and orchestration in services or focused
    action classes.
-   Keep controllers thin.
-   Use database transactions in the appropriate application/service
    boundary.
-   Keep services cohesive; split unrelated responsibilities.
-   Avoid giant "god" services.
-   Do not duplicate the same business rule across controllers, jobs,
    commands, and listeners.

### 4.4 Validation and authorization

-   Use Form Request classes for substantial or reusable request
    validation.
-   Validate all untrusted input on the server.
-   Enforce authorization on the server for every protected action.
-   Use Policies/Gates and role/permission checks consistently.
-   Hiding a button in the UI is not authorization.
-   Test both allowed and denied access, including ownership and scope
    restrictions.
-   Avoid mass-assignment vulnerabilities through deliberate `$fillable`
    or `$guarded` configuration.

### 4.5 API and response consistency

-   Use API Resources or an equivalent consistent response layer where
    appropriate.
-   Keep response structures, status codes, pagination, and error
    formats consistent.
-   Do not expose internal model fields or sensitive information
    unintentionally.
-   Version APIs when compatibility requirements justify it.

------------------------------------------------------------------------

## 5. Frontend Architecture

Use the existing frontend stack and patterns. If the project uses React,
Inertia, and Tailwind, keep their responsibilities clear.

Recommended organization:

``` text
resources/
  js/
    components/
      ui/             # Reusable primitive components
      shared/         # Shared application components
      forms/          # Reusable form patterns
      tables/         # Reusable table patterns
    layouts/           # Application and authentication layouts
    pages/             # Route-level pages grouped by module
    hooks/             # Reusable React hooks
    lib/               # Utilities and shared helpers
    types/             # Shared TypeScript types
    styles/            # Global style entry points and tokens
  css/
    app.css
    tokens.css
```

Adapt this structure to the existing project; do not move files solely
to match an example.

### Frontend rules

-   Keep page components focused on page composition.
-   Extract reusable UI and repeated behavior.
-   Avoid oversized components and deeply nested conditional rendering.
-   Keep state as local as practical; use shared/global state only when
    justified.
-   Avoid duplicating server-owned business rules in frontend code.
-   Keep TypeScript types accurate where TypeScript is used.
-   Handle loading, empty, error, success, and disabled states.
-   Avoid unnecessary client-side dependencies.
-   Use semantic HTML and accessible controls.
-   Preserve existing routing, navigation, and Inertia conventions.

------------------------------------------------------------------------

## 6. Unified Design System & Visual Consistency

**This is a mandatory application-wide requirement. Every module must
look and behave like part of one cohesive product.**

### 6.1 Centralized design tokens

Define and reuse centralized tokens for:

-   Color palette and semantic colors
-   Typography family, scale, weight, and line height
-   Spacing scale
-   Container widths
-   Grid and layout gaps
-   Border widths and radii
-   Shadows and elevation
-   Component heights
-   Breakpoints
-   Transitions and motion
-   Z-index layers

Do not introduce arbitrary one-off values when an existing token is
appropriate.

Example spacing scale:

  Token     Value
  ------- -------
  2XS         2px
  XS          4px
  SM          8px
  MD         12px
  LG         16px
  XL         24px
  2XL        32px
  3XL        48px
  4XL        64px

Use a consistent scale; exact values may be adjusted to suit the
product, but changes must be centralized.

### 6.2 Typography consistency

Define semantic text roles such as:

-   Display / page title
-   Section heading
-   Card heading
-   Body
-   Secondary body
-   Label
-   Helper text
-   Caption
-   Button text
-   Table heading and cell

The same semantic role must use the same font size, weight, line height,
and color rules throughout the application, except for documented
responsive adjustments.

Do not style text based only on where it happens to appear. Style it
according to its semantic role.

### 6.3 Layout consistency

-   Use a consistent page container and content-width strategy.
-   Page titles, descriptions, breadcrumbs, and page actions must follow
    a shared page-header pattern.
-   Use consistent section spacing and alignment.
-   Cards, panels, forms, tables, and dialogs must follow common padding
    and radius rules.
-   Align related content to a consistent grid.
-   Maintain consistent sidebar, navigation, and content behavior.
-   Do not create arbitrary page-specific layouts when an established
    shared layout fits.

### 6.4 Component consistency

Create reusable components for common UI patterns, including:

-   Buttons and icon buttons
-   Text inputs, textareas, selects, checkboxes, and radio controls
-   Form fields, labels, helper text, and validation errors
-   Cards and panels
-   Tables, pagination, and filters
-   Badges and status indicators
-   Dropdowns and tooltips
-   Modals and confirmation dialogs
-   Tabs and navigation
-   Alerts and notifications
-   Empty, loading, and error states

Equivalent components must share the same visual language, dimensions,
spacing, and interaction behavior.

Before creating a new component, search the project for an existing
equivalent. Extend or compose existing components where appropriate.

### 6.5 Interaction states

Define consistent behavior and styling for:

-   Default
-   Hover
-   Focus-visible
-   Active / pressed
-   Selected
-   Disabled
-   Loading
-   Invalid / error
-   Success
-   Read-only

Ensure keyboard focus is visible. Do not rely on color alone to
communicate status.

### 6.6 Minimal, modern visual direction

-   Prefer clean hierarchy, whitespace, alignment, and restrained color.
-   Avoid unnecessary gradients, excessive shadows, decorative borders,
    animations, and visual clutter.
-   Avoid oversized headings, oversized cards, and excessive empty
    space.
-   Do not add decoration that does not improve usability or information
    hierarchy.
-   Maintain readable contrast and comfortable line lengths.
-   Use icons consistently and only when they improve recognition or
    usability.
-   Do not make every section visually different just to make it look
    unique.

### 6.7 Cross-section design governance

Before implementing any new page or module:

1.  Inspect at least one existing page of the same type.
2.  Reuse the existing layout, typography, spacing, and component
    patterns.
3.  Compare the new page with related modules.
4.  Verify shared elements remain visually consistent.
5.  Document and justify any intentional exception.

No module may introduce its own independent design system.

------------------------------------------------------------------------

## 7. Responsive Design

Use a mobile-first strategy and define a consistent breakpoint system. A
six-breakpoint starting point is:

  Name               Width
  --------------- --------
  Small mobile       320px
  Mobile             480px
  Tablet             768px
  Laptop            1024px
  Desktop           1280px
  Large desktop     1536px

These are project design targets, not a requirement to write a media
query for every breakpoint on every component. Use fluid layouts between
breakpoints.

Verify:

-   No unintended horizontal overflow.
-   Navigation adapts appropriately.
-   Forms remain usable on small screens.
-   Tables have a deliberate responsive strategy.
-   Cards and grids reflow naturally.
-   Images preserve suitable aspect ratios.
-   Dialogs and dropdowns fit the viewport.
-   Touch targets are comfortable.
-   Content is not hidden when it remains important.
-   Typography and spacing scale intentionally.
-   Responsive behavior remains consistent across modules.

Test at the project's supported viewport sizes, including narrow mobile,
common mobile, tablet, laptop, and desktop.

------------------------------------------------------------------------

## 8. Cross-Module Isolation & Conflict Prevention

**A change in one module must not unintentionally break another
module.** This applies to visual design, functionality, database
behavior, routes, permissions, shared state, and shared components.

### 8.1 Dependency awareness

Before changing a shared file or component:

-   Search for all usages and imports.
-   Identify every module and page that depends on it.
-   Check its props, types, variants, CSS selectors, and behavior.
-   Determine whether the change is backward-compatible.
-   Identify affected tests and user flows.

### 8.2 CSS and styling isolation

-   Prefer component-scoped styles, CSS modules, or carefully namespaced
    classes.
-   Avoid broad selectors that unexpectedly affect unrelated pages.
-   Avoid global element selectors for page-specific styling.
-   Do not use `!important` as a routine solution.
-   Keep design tokens global, but keep module-specific layout rules
    scoped.
-   Avoid conflicting Tailwind class combinations and duplicated style
    definitions.
-   Do not change global tokens to fix a one-page issue unless the
    global change is intentional and all affected pages are checked.

### 8.3 Shared component change protocol

When changing a shared component:

1.  Find all usages.
2.  Understand existing variants and contracts.
3.  Preserve existing behavior by default.
4.  Add a new explicit variant or optional prop if necessary rather than
    breaking existing consumers.
5.  Update types and documentation.
6.  Add or update component tests.
7.  Run tests for every materially affected module.
8.  Use Playwright MCP to verify representative pages from all affected
    modules.
9.  Check responsive layouts and visual consistency.

### 8.4 Backend and data isolation

-   Avoid hidden coupling between modules.
-   Keep module-specific business rules within the appropriate boundary.
-   Use explicit service contracts for cross-module operations.
-   Avoid circular dependencies.
-   Do not let one module directly manipulate another module's internal
    data without an intentional contract.
-   Coordinate shared database changes across all dependent modules.
-   Check events, listeners, jobs, notifications, policies, and
    scheduled tasks for side effects.
-   Protect module-specific authorization and ownership rules.

### 8.5 Regression prevention

For every change, identify:

-   Directly affected pages and flows
-   Shared components affected
-   Related modules that may regress
-   Database and API consumers
-   Permission-sensitive operations
-   Responsive layouts that may change

Run targeted regression checks and broader checks when a shared
foundation is changed.

------------------------------------------------------------------------

## 9. Playwright MCP --- Mandatory Browser Verification

**The configured Playwright MCP server must be used after every
change.** It is the required browser-verification mechanism for this
project.

### 9.1 Required workflow

After each implementation change:

1.  Start or confirm the application is running in the correct
    environment.
2.  Use Playwright MCP to open the relevant route.
3.  Wait for the page to reach a stable state.
4.  Verify the requested feature in the browser.
5.  Exercise relevant interactions: links, buttons, forms, filters,
    pagination, dialogs, dropdowns, and other changed controls.
6.  Verify validation and error states where relevant.
7.  Verify authorization behavior where relevant, including denied
    access when practical.
8.  Check relevant viewport sizes.
9.  Inspect browser console errors and failed requests where supported.
10. Inspect related modules if shared code, global styles, layouts,
    routes, or database contracts were changed.
11. Fix regressions and repeat the browser checks.

### 9.2 Minimum verification matrix

Choose the applicable cases for each change; do not mechanically test
irrelevant flows.

  -----------------------------------------------------------------------
  Change type                         Required browser checks
  ----------------------------------- -----------------------------------
  New page                            Page loads, content, navigation,
                                      responsive layout

  Form change                         Input, validation, submit,
                                      success/error feedback

  CRUD change                         Create, read, update,
                                      delete/restore as applicable

  Permission change                   Authorized and unauthorized user
                                      behavior

  Shared component                    All materially affected pages and
                                      variants

  Global CSS/token                    Representative pages across all
                                      major modules

  Navigation/layout                   Main routes, active states, mobile
                                      navigation

  Database-backed feature             Real persisted result and relevant
                                      user flow

  Responsive change                   Mobile, tablet, laptop, desktop

  Authentication                      Login/logout and protected-route
                                      behavior
  -----------------------------------------------------------------------

### 9.3 Playwright evidence and reporting

For each verification cycle, report:

-   Routes visited
-   User flows exercised
-   Viewports checked
-   Important assertions/results
-   Console or network errors found
-   Regressions fixed
-   Remaining failures or limitations

Do not fabricate screenshots, test output, browser observations, or MCP
execution.

If the Playwright MCP server is not available, state that browser
verification is blocked and request that the MCP connection be restored
or provide the exact steps needed. Do not mark the task fully verified.

### 9.4 Complementary automated checks

Playwright MCP complements, but does not replace:

-   Unit tests
-   Feature/integration tests
-   Database tests
-   Static analysis
-   Formatting/lint checks
-   Production build checks
-   Security checks

Run the relevant project commands discovered from `composer.json`,
`package.json`, and project documentation. Do not invent command names.

------------------------------------------------------------------------

## 10. Security Requirements

-   Use Laravel authentication and authorization correctly.
-   Enforce authorization server-side on every protected operation.
-   Use Policies and Gates consistently.
-   Validate and normalize untrusted input.
-   Prevent mass-assignment vulnerabilities.
-   Use CSRF protection for applicable web requests.
-   Escape output and handle rich text safely to prevent XSS.
-   Use Eloquent/query bindings and avoid unsafe raw SQL.
-   Rate-limit sensitive endpoints.
-   Validate file type, size, content, and storage rules.
-   Store passwords using Laravel's secure hashing facilities.
-   Protect secrets in environment variables; never commit secrets.
-   Avoid exposing sensitive fields in logs, API responses, or frontend
    props.
-   Use secure session and cookie settings appropriate to deployment.
-   Test authorization boundaries and ownership restrictions.
-   Keep dependencies updated and review security advisories.

------------------------------------------------------------------------

## 11. Performance & Scalability

-   Prevent N+1 queries.
-   Use eager loading intentionally.
-   Paginate large result sets.
-   Add indexes based on measured query patterns.
-   Cache expensive, stable results where appropriate.
-   Define cache keys, TTLs, and invalidation rules.
-   Use queues for appropriate long-running tasks.
-   Optimize images and static assets.
-   Avoid unnecessary frontend re-renders and oversized bundles.
-   Monitor slow queries and expensive endpoints.
-   Use database transactions for consistency, not as a substitute for
    good design.
-   Design for growth without premature distributed architecture.

------------------------------------------------------------------------

## 12. Testing Strategy

Use the testing tools already established by the project.

### Test layers

-   Unit tests for isolated business logic.
-   Feature tests for HTTP endpoints and application behavior.
-   Integration tests for interactions between components and services.
-   Database tests for relationships, constraints, and transactions.
-   Authorization tests for roles, permissions, and ownership.
-   Browser/E2E tests for critical user journeys.
-   Visual regression tests where the tooling and project justify them.

### Testing rules

-   Every important bug fix should include a regression test.
-   Every important business rule should have automated coverage.
-   Test both successful and failure paths.
-   Test unauthorized and invalid input cases.
-   Keep tests deterministic and isolated.
-   Do not weaken or delete a test merely to get a green build.
-   Use factories and controlled test data.
-   Do not rely on production data for automated tests.

------------------------------------------------------------------------

## 13. Accessibility & User Experience

Aim for WCAG 2.2 AA where practical.

-   Use semantic HTML.
-   Support keyboard navigation.
-   Provide visible focus indicators.
-   Associate labels with form controls.
-   Provide useful validation and error messages.
-   Use sufficient color contrast.
-   Do not communicate meaning by color alone.
-   Support reduced-motion preferences.
-   Provide loading, empty, success, and failure states.
-   Prevent accidental destructive actions with appropriate
    confirmation.
-   Make navigation and page hierarchy predictable.
-   Ensure responsive controls remain usable with touch input.

------------------------------------------------------------------------

## 14. Logging, Monitoring, Backup & Recovery

-   Log meaningful application errors and security-relevant events.
-   Avoid logging passwords, tokens, secrets, or unnecessary personal
    data.
-   Record important business changes with actor, timestamp, and context
    where appropriate.
-   Monitor failed jobs, application exceptions, and slow queries.
-   Define backup frequency and retention.
-   Back up both database and required uploaded files.
-   Test restoration procedures periodically.
-   Document deployment and rollback steps.
-   Use environment-specific configuration.

------------------------------------------------------------------------

## 15. Documentation & Project Governance

Maintain documentation that reflects the actual implementation:

-   `PROJECT_REQUIREMENTS.md` --- functional and non-functional
    requirements.
-   `ARCHITECTURE.md` --- architecture boundaries and decisions.
-   `DATABASE_SCHEMA.md` --- entities, relationships, constraints, and
    data ownership.
-   `DESIGN_SYSTEM.md` --- tokens, components, layout, and responsive
    rules.
-   `CODING_STANDARDS.md` --- naming, conventions, and code practices.
-   `TESTING.md` --- test commands and verification strategy.
-   `DEPLOYMENT.md` --- environments, deployment, backup, and rollback.

Document important architectural decisions and their trade-offs. Update
documentation when implementation changes make it inaccurate.

------------------------------------------------------------------------

## 16. Definition of Done

A task is complete only when all applicable conditions are met:

### Functionality

-   [ ] Requested behavior is implemented.
-   [ ] Existing expected behavior is preserved.
-   [ ] Validation and error handling are correct.
-   [ ] Authorization is enforced server-side.

### Architecture and data

-   [ ] No unnecessary data duplication was introduced.
-   [ ] Database relationships and constraints are correct.
-   [ ] Business logic is in the appropriate layer.
-   [ ] No unnecessary coupling or circular dependency was introduced.
-   [ ] Migrations and rollback/data implications were considered.

### Design and responsive behavior

-   [ ] Existing design tokens and reusable components are used.
-   [ ] Typography and spacing are consistent.
-   [ ] The new or changed page matches the application's visual
    language.
-   [ ] No unintended global styling changes occurred.
-   [ ] Relevant responsive viewports were checked.
-   [ ] No unintended overflow or broken layout exists.

### Regression and verification

-   [ ] All affected module dependencies were inspected.
-   [ ] Shared component consumers were checked where applicable.
-   [ ] Relevant automated tests passed.
-   [ ] Static analysis/lint/build checks were run as applicable.
-   [ ] Playwright MCP browser verification was performed.
-   [ ] Related sections were checked for conflicts or regressions.
-   [ ] Console/network errors were reviewed where supported.
-   [ ] Any remaining limitation is clearly reported.

### Documentation and delivery

-   [ ] Relevant documentation was updated.
-   [ ] No unrelated files or behavior were changed unnecessarily.
-   [ ] Final report lists files/modules changed.
-   [ ] Final report lists checks actually executed and their outcomes.
-   [ ] Unverified items are explicitly identified.

------------------------------------------------------------------------

## 17. Required Final Report from the AI Agent

At the end of each task, provide a concise but specific report with:

1.  **Implemented:** What changed and why.
2.  **Database:** Migrations, relationships, constraints, or data
    changes, if any.
3.  **Affected modules:** Pages, components, services, routes, and
    shared code touched.
4.  **Conflict/regression review:** Which dependent sections were
    checked.
5.  **Playwright MCP:** Routes, flows, and viewports tested, with actual
    results.
6.  **Automated checks:** Exact commands run and pass/fail outcomes.
7.  **Known limitations:** Anything not tested, blocked, or still
    unresolved.

Never report "all tests passed" or "fully verified" unless the
corresponding checks were actually executed successfully.

------------------------------------------------------------------------

## 18. Final Engineering Philosophy

Build the application with the following priorities:

-   **Database:** normalized where appropriate, reliable, consistent,
    and protected by constraints.
-   **Backend:** modular, layered, testable, and maintainable.
-   **Frontend:** reusable, accessible, and easy to extend.
-   **Design:** minimal, modern, unified, and consistent across every
    section.
-   **Responsive behavior:** mobile-first and verified across defined
    viewports.
-   **Security:** enforced by design, not added as an afterthought.
-   **Performance:** measured and optimized without premature
    complexity.
-   **Quality:** verified after every change using automated checks and
    Playwright MCP.
-   **Compatibility:** changes in one module must not unexpectedly break
    another.
-   **Maintainability:** clear code, useful documentation, and
    deliberate architecture.

**The application must feel like one coherent product, not a collection
of independently designed modules. Every change must preserve that
coherence and be verified before it is considered complete.**
