import { configure } from 'arktype/config';

// Match Zod object defaults: drop undeclared keys, and treat optional keys as
// accepting an explicit `undefined` (JSON clients and form state both send it).
configure({
  onUndeclaredKey: 'delete',
  exactOptionalPropertyTypes: false,
});
