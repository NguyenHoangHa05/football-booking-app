// ===================================
// CONTROLLER: MATCHES (TRẬN ĐẤU)
// ===================================

const db = require('../config/db');
const { success, error } = require('../utils/response');

// ===== LẤY DANH SÁCH TRẬN ĐẤU =====
exports.getAllMatches = (req, res) => {
  try {
    const query = `
      SELECT 
        m.id,
        m.title,
        m.description,
        m.match_date,
        m.start_time,
        m.end_time,
        m.max_players,
        m.current_players,
        m.level,
        m.status,
        f.name as field_name,
        f.address as field_address,
        u.full_name as created_by_name,
        m.created_at,
        m.updated_at
      FROM matches m
      LEFT JOIN fields f ON m.field_id = f.id
      LEFT JOIN users u ON m.created_by = u.id
      WHERE m.status IN ('open', 'full')
      ORDER BY m.match_date DESC, m.start_time DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        console.error('Lỗi lấy danh sách trận:', err);
        return error(res, 'Lỗi server', 500);
      }

      return success(res, 'Lấy danh sách trận thành công', results);
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== LẤY CHI TIẾT TRẬN ĐẤU =====
exports.getMatchById = (req, res) => {
  try {
    const matchId = req.params.id;

    const query = `
      SELECT 
        m.id,
        m.title,
        m.description,
        m.match_date,
        m.start_time,
        m.end_time,
        m.max_players,
        m.current_players,
        m.level,
        m.status,
        f.name as field_name,
        f.address as field_address,
        u.full_name as created_by_name,
        m.created_at,
        m.updated_at
      FROM matches m
      LEFT JOIN fields f ON m.field_id = f.id
      LEFT JOIN users u ON m.created_by = u.id
      WHERE m.id = ?
    `;

    db.query(query, [matchId], (err, results) => {
      if (err) {
        console.error('Lỗi lấy chi tiết trận:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (results.length === 0) {
        return error(res, 'Trận đấu không tồn tại', 404);
      }

      // Lấy danh sách người tham gia
      db.query(
        `SELECT u.id, u.full_name, u.email, mp.created_at FROM match_players mp
         JOIN users u ON mp.user_id = u.id
         WHERE mp.match_id = ? AND mp.status = 'joined'
         ORDER BY mp.created_at`,
        [matchId],
        (err, players) => {
          if (err) {
            console.error('Lỗi lấy danh sách người tham gia:', err);
            return error(res, 'Lỗi server', 500);
          }

          results[0].players = players;
          return success(res, 'Lấy chi tiết trận thành công', results[0]);
        }
      );
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== TẠO TRẬN ĐẤU MỚI =====
exports.createMatch = (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, match_date, start_time, end_time, max_players, level, field_id } =
      req.body;

    if (!title || !match_date || !start_time || !end_time || !max_players) {
      return error(res, 'Tiêu đề, ngày, giờ, số người là bắt buộc', 400);
    }

    const query = `
      INSERT INTO matches (
        field_id, created_by, title, description, match_date, 
        start_time, end_time, max_players, current_players, level, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'open')
    `;

    db.query(
      query,
      [
        field_id || null,
        userId,
        title,
        description || null,
        match_date,
        start_time,
        end_time,
        max_players,
        level || 'beginner',
      ],
      (err, result) => {
        if (err) {
          console.error('Lỗi tạo trận:', err);
          return error(res, 'Lỗi server', 500);
        }

        const matchId = result.insertId;

        // Thêm người tạo vào danh sách người tham gia
        db.query(
          'INSERT INTO match_players (match_id, user_id, status) VALUES (?, ?, "joined")',
          [matchId, userId],
          (err) => {
            if (err) {
              console.error('Lỗi thêm người tham gia:', err);
              return error(res, 'Lỗi server', 500);
            }

            return success(
              res,
              'Tạo trận đấu thành công',
              { matchId },
              201
            );
          }
        );
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== THAM GIA TRẬN ĐẤU =====
exports.joinMatch = (req, res) => {
  try {
    const userId = req.user.id;
    const matchId = req.params.id;

    // Kiểm tra trận tồn tại
    db.query('SELECT status, max_players, current_players FROM matches WHERE id = ?', [matchId], (err, matchResults) => {
      if (err) {
        console.error('Lỗi kiểm tra trận:', err);
        return error(res, 'Lỗi server', 500);
      }

      if (matchResults.length === 0) {
        return error(res, 'Trận đấu không tồn tại', 404);
      }

      const match = matchResults[0];

      // Kiểm tra trạng thái trận
      if (match.status !== 'open') {
        return error(res, 'Trận đã kết thúc hoặc đã hủy', 400);
      }

      // Kiểm tra số người
      if (match.current_players >= match.max_players) {
        return error(res, 'Trận đã đủ người', 400);
      }

      // Kiểm tra user đã tham gia chưa
      db.query(
        'SELECT id FROM match_players WHERE match_id = ? AND user_id = ? AND status = "joined"',
        [matchId, userId],
        (err, playerResults) => {
          if (err) {
            console.error('Lỗi kiểm tra người tham gia:', err);
            return error(res, 'Lỗi server', 500);
          }

          if (playerResults.length > 0) {
            return error(res, 'Bạn đã tham gia trận này rồi', 400);
          }

          // Thêm người tham gia
          db.query(
            'INSERT INTO match_players (match_id, user_id, status) VALUES (?, ?, "joined")',
            [matchId, userId],
            (err) => {
              if (err) {
                console.error('Lỗi thêm người tham gia:', err);
                return error(res, 'Lỗi server', 500);
              }

              // Cập nhật current_players
              const newCurrentPlayers = match.current_players + 1;
              let newStatus = match.status;

              if (newCurrentPlayers >= match.max_players) {
                newStatus = 'full';
              }

              db.query(
                'UPDATE matches SET current_players = ?, status = ? WHERE id = ?',
                [newCurrentPlayers, newStatus, matchId],
                (err) => {
                  if (err) {
                    console.error('Lỗi cập nhật trận:', err);
                    return error(res, 'Lỗi server', 500);
                  }

                  return success(res, 'Tham gia trận thành công');
                }
              );
            }
          );
        }
      );
    });
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};

// ===== RỜI TRẬN ĐẤU =====
exports.leaveMatch = (req, res) => {
  try {
    const userId = req.user.id;
    const matchId = req.params.id;

    // Kiểm tra người tham gia tồn tại
    db.query(
      'SELECT id FROM match_players WHERE match_id = ? AND user_id = ? AND status = "joined"',
      [matchId, userId],
      (err, playerResults) => {
        if (err) {
          console.error('Lỗi kiểm tra người tham gia:', err);
          return error(res, 'Lỗi server', 500);
        }

        if (playerResults.length === 0) {
          return error(res, 'Bạn không tham gia trận này', 404);
        }

        // Cập nhật trạng thái người tham gia
        db.query(
          'UPDATE match_players SET status = "cancelled" WHERE match_id = ? AND user_id = ?',
          [matchId, userId],
          (err) => {
            if (err) {
              console.error('Lỗi rời trận:', err);
              return error(res, 'Lỗi server', 500);
            }

            // Cập nhật current_players
            db.query(
              `UPDATE matches 
               SET current_players = current_players - 1,
                   status = IF(current_players - 1 < max_players, 'open', status)
               WHERE id = ?`,
              [matchId],
              (err) => {
                if (err) {
                  console.error('Lỗi cập nhật trận:', err);
                  return error(res, 'Lỗi server', 500);
                }

                return success(res, 'Rời trận thành công');
              }
            );
          }
        );
      }
    );
  } catch (err) {
    console.error('Lỗi:', err);
    return error(res, 'Lỗi server', 500);
  }
};
