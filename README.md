# Alibabasteel

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## Security notes / pre-production checklist

These items come from a configuration-level review. The server code (`src/server.ts`, auth, uploads) was not reviewed, so treat them as a checklist, not confirmed findings.

- **Secrets:** set a strong, random `JWT_SECRET` and a real bcrypt `ADMIN_PASSWORD_HASH`. Never deploy the `.env.example` placeholders unchanged.
- **Uploads:** enforce `MAX_UPLOAD_SIZE_MB`, validate MIME type and extension, generate server-side filenames, and validate stored `uploadedImages` paths against path traversal.
- **Service worker:** `ngsw-config.json` caches `/api/**` for 1h. Keep authenticated and admin endpoints (for example Inquiry contact data and `internalNotes`) out of that group, or send `Cache-Control: no-store`. Consider a negative pattern such as `!/api/admin/**` once the real route layout is confirmed.
- **Public Q&A:** public queries must filter on `approved = true`.
- **PII:** Inquiry contact data is stored in plaintext. Restrict access to the database file and its backups. SQLite is configured, and switching to PostgreSQL requires regenerating migrations.
- **Server hardening:** add security headers, rate limiting, body-size limits and a restrictive CORS policy.
- **Dependencies:** run `npm audit` and review `package-lock.json`. Confirm whether `@prisma/client` and `prisma` (currently devDependencies) are needed at runtime.
