const db = require('../config/db');

class MembershipModel {
  static async findByMemberId(memberId) {
    const query = `
      SELECT * FROM memberships
      WHERE member_id = ?
        AND status = 'ACTIVE'
        AND end_date >= CURDATE()
      ORDER BY end_date DESC
      LIMIT 1
    `;
    const [rows] = await db.execute(query, [memberId]);
    return rows[0];
  }
}

module.exports = MembershipModel;