/**
 * Read-only DB helper: discovers an existing active employee in the active client's
 * shared MySQL database who has Administrator / maximum ESS (WorkSched) module access.
 *
 * Used by `worksched.setup.ts` when running WorkSched standalone (no hardcoded usernames).
 */
const { connect } = require('./db.cjs');

async function findBestFullAccessWorkSchedEmployee() {
  const { conn: c, env } = await connect();

  try {
    const [allMods] = await c.query('SELECT id, module_id AS parent_id, module FROM tbl_modules');
    const byId = new Map(allMods.map((r) => [r.id, r]));
    const rootOf = (row) => {
      let cur = row;
      let guard = 0;
      while (cur && cur.parent_id && byId.get(cur.parent_id) && guard++ < 25) {
        cur = byId.get(cur.parent_id);
      }
      return cur;
    };

    const essModIds = allMods
      .filter((r) => rootOf(r)?.module === 'employee_self_service-win')
      .map((r) => r.id);

    let rows = [];
    if (essModIds.length > 0) {
      [rows] = await c.query(
        `
        SELECT
          u.id AS user_id,
          u.username,
          TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS full_name,
          ut.name AS user_type,
          ut.is_administrator,
          e.code AS emp_code,
          (
            SELECT COUNT(DISTINCT m_id) FROM (
              SELECT um.module_id AS m_id
                FROM tbl_user_modules um
               WHERE um.user_id = u.id AND um.module_id IN (?)
              UNION
              SELECT ugm.module_id AS m_id
                FROM tbl_user_user_groups uug
                JOIN tbl_user_group_modules ugm ON ugm.user_group_id = uug.user_group_id
               WHERE uug.user_id = u.id AND ugm.module_id IN (?)
            ) t
          ) AS ess_mod_count
        FROM tbl_users u
        JOIN tbl_employees e ON e.user_id = u.id
        JOIN tbl_user_types ut ON ut.id = u.user_type_id
        WHERE u.active = 1
          AND e.active = 1
          AND COALESCE(u.username, '') <> ''
        ORDER BY ut.is_administrator DESC, ess_mod_count DESC, u.id ASC
        LIMIT 1
        `,
        [essModIds, essModIds]
      );
    } else {
      [rows] = await c.query(`
        SELECT
          u.id AS user_id,
          u.username,
          TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS full_name,
          ut.name AS user_type,
          ut.is_administrator,
          e.code AS emp_code,
          0 AS ess_mod_count
        FROM tbl_users u
        JOIN tbl_employees e ON e.user_id = u.id
        JOIN tbl_user_types ut ON ut.id = u.user_type_id
        WHERE u.active = 1
          AND e.active = 1
          AND COALESCE(u.username, '') <> ''
        ORDER BY ut.is_administrator DESC, u.id ASC
        LIMIT 1
      `);
    }

    if (!rows.length) {
      return null;
    }

    const best = rows[0];
    return {
      client: env.CLIENT,
      dbName: env.DB_NAME,
      userId: best.user_id,
      username: String(best.username).trim(),
      fullName: String(best.full_name || best.username).trim(),
      empCode: String(best.emp_code || best.username).trim(),
      userType: String(best.user_type || ''),
      essModCount: Number(best.ess_mod_count || 0),
      totalEssModules: essModIds.length,
    };
  } finally {
    await c.end();
  }
}

module.exports = { findBestFullAccessWorkSchedEmployee };
