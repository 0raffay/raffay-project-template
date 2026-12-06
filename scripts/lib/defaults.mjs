// Default rules for check-structure / check-docs. A project overrides keys in scripts/check.config.mjs.
// Keep these in sync with docs/guidelines/{monorepo,backend,frontend}-structure.md.
export default {
  /** Top-level folders allowed at the repo root (git-ignored folders are skipped automatically). */
  rootFolders: ['apps', 'packages', 'docs', 'scripts', 'deploy', '.github', '.claude', '.husky', '.vscode'],

  /** Folders in packages/contracts/src that are not features. */
  contractsNonFeatureFolders: ['common'],

  /** Features that legitimately have no contracts folder (frontend-only or no wire format). */
  featuresWithoutContracts: ['marketing', 'health'],

  /** Features that have no docs/implementation folder (keep this empty unless there's a reason). */
  featuresWithoutDocs: [],

  api: {
    srcEntries: ['main.ts', 'setup.ts', 'app.module.ts', 'env.ts', 'config', 'features', 'providers', 'infrastructure', 'common'],
    featureFolders: ['dto', 'entities', 'jobs', 'events'],
    /** Suffixes allowed anywhere in apps/api/src. Outside features/, plain kebab-case names are allowed too. */
    suffixes: [
      '.module.ts', '.controller.ts', '.service.ts', '.queries.ts', '.dto.ts', '.entity.ts', '.schema.ts',
      '.processor.ts', '.jobs.ts', '.gateway.ts', '.event.ts', '.listener.ts', '.guard.ts', '.strategy.ts',
      '.decorator.ts', '.filter.ts', '.interceptor.ts', '.pipe.ts', '.config.ts', '.driver.ts', '.transport.ts',
      '.adapter.ts', '.types.ts', '.constants.ts', '.utils.ts', '.spec.ts', '.e2e-spec.ts',
    ],
    /** Which suffixes are allowed in each feature subfolder. */
    featureFolderSuffixes: {
      dto: ['.dto.ts'],
      entities: ['.entity.ts', '.schema.ts', '.spec.ts'],
      jobs: ['.processor.ts', '.jobs.ts', '.spec.ts'],
      events: ['.event.ts', '.listener.ts', '.spec.ts'],
    },
  },

  web: {
    srcEntries: [
      'main.tsx', 'app.tsx', 'router.ts', 'routeTree.gen.ts', 'env.ts', 'vite-env.d.ts',
      'routes', 'features', 'components', 'hooks', 'lib', 'providers', 'styles', 'assets', 'test',
    ],
    featureFolders: ['api', 'components', 'context', 'hooks', 'pages'],
    apiSuffixes: ['.service.ts', '.keys.ts', '.api.ts', '.types.ts', '.handlers.ts', '.test.ts'],
  },

  /**
   * File names (without .tsx) allowed in apps/web/src/components/ui: the shadcn registry. Files there come
   * only from `pnpm dlx shadcn@latest add` (docs/guidelines/libraries/shadcn-ui.md §2). When shadcn ships a
   * new component, add it with the CLI and extend this list in scripts/check.config.mjs.
   */
  shadcnComponents: [
    'accordion', 'alert', 'alert-dialog', 'aspect-ratio', 'avatar', 'badge', 'breadcrumb', 'button',
    'button-group', 'calendar', 'card', 'carousel', 'chart', 'checkbox', 'collapsible', 'combobox', 'command',
    'context-menu', 'dialog', 'drawer', 'dropdown-menu', 'empty', 'field', 'form', 'hover-card', 'input',
    'input-group', 'input-otp', 'item', 'kbd', 'label', 'menubar', 'native-select', 'navigation-menu',
    'pagination', 'popover', 'progress', 'radio-group', 'resizable', 'scroll-area', 'select', 'separator',
    'sheet', 'sidebar', 'skeleton', 'slider', 'sonner', 'spinner', 'switch', 'table', 'tabs', 'textarea',
    'toast', 'toaster', 'toggle', 'toggle-group', 'tooltip',
  ],

  /** Warnings only (check:structure never fails on these). See code-principles.md §4 "How to split". */
  softLimits: {
    /** Working file size; ESLint max-lines is the hard ceiling (api 600 · web 450). Counts non-blank, non-comment lines. */
    fileLines: { api: 400, web: 300 },
    /** Files in one folder of a feature (api feature root or subfolder, web feature subfolder). */
    folderFiles: 12,
    /** Files exempt from fileLines: data, not logic. */
    declarative: [
      '.schemas.ts', '.enums.ts', '.constants.ts', '.handlers.ts', '.columns.tsx', '.gen.ts',
      '.spec.ts', '.e2e-spec.ts', '.test.ts', '.test.tsx',
    ],
    declarativeFolders: ['/providers/mail/templates/', '/migrations/'],
    /** File-name stems that say where code was cut from, not what it does. */
    vagueNames: /(^|[-.])(helpers?|misc|stuff|common-utils|part-?\d+|\d+)$|^utils$/,
  },

  contracts: {
    suffixes: ['.schemas.ts', '.enums.ts', '.routes.ts', '.events.ts', '.test.ts'],
  },

  docs: {
    /** Route folders whose pages must appear in some feature's §7 Pages. */
    pageRouteFolders: ['_app', '_public'],
    /** Statuses at which a feature plan must not contain <placeholders>. */
    finalStatuses: ['Approved', 'In progress', 'Done', 'Changed'],
  },
};
