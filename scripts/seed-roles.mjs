import { roles } from '../lib/roles.mjs'
import { writeFileSync } from 'node:fs'
export const sql =
  '-- Generated with node scripts/seed-roles.mjs\ninsert into urbannexcart.professional_roles (id,label) values\n' +
  roles
    .map((r) => '(' + r.id + ",'" + r.label.replaceAll("'", "''") + "')")
    .join(',\n') +
  '\non conflict (id) do update set label=excluded.label;\n'
if (import.meta.main)
  writeFileSync(new URL('../db/roles.sql', import.meta.url), sql)
