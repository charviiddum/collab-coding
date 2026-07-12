//backend>routes>messageRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const db = require("../config/db");

router.get("/:roomId", auth, async (req, res) => {
  const { roomId } = req.params;
  const { cursor } = req.query;
  const userId = req.user.id;

  try {

    const member = await db.query(
      `
      SELECT
        rm.role,
        r.created_by = $2 AS is_owner

      FROM room_members rm

      JOIN rooms r
      ON r.id = rm.room_id

      WHERE
        rm.room_id = $1
        AND rm.user_id = $2
      `,
      [roomId, userId]
    );

    if (!member.rows.length) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    const canChat =
      member.rows[0].is_owner ||
      member.rows[0].role === "editor" ||
      member.rows[0].role === "admin";

    if (!canChat) {
      return res.status(403).json({
        message: "Viewers cannot access chat"
      });
    }

    let query;
    let values;

    if (cursor) {
      query = `
        SELECT
          m.id,
          m.content,
          m.created_at,
          m.reply_to_id,
          u.username,
          ru.username AS reply_username,
          rm.content AS reply_content
        FROM messages m
        JOIN users u ON m.user_id = u.id
        LEFT JOIN messages rm ON rm.id = m.reply_to_id
        LEFT JOIN users ru ON ru.id = rm.user_id
        WHERE m.room_id = $1
        AND m.created_at < $2
        ORDER BY m.created_at DESC
        LIMIT 20
      `;
      values = [roomId, cursor];
    } else {
      query = `
        SELECT
          m.id,
          m.content,
          m.created_at,
          m.reply_to_id,
          u.username,
          ru.username AS reply_username,
          rm.content AS reply_content
        FROM messages m
        JOIN users u ON m.user_id = u.id
        LEFT JOIN messages rm ON rm.id = m.reply_to_id
        LEFT JOIN users ru ON ru.id = rm.user_id
        WHERE m.room_id = $1
        ORDER BY m.created_at DESC
        LIMIT 20
      `;
      values = [roomId];
    }

    const result = await db.query(query, values);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
