//C:\projects\Collab\backend\routes\downloadRoutes.js
const express = require("express");
const router = express.Router();

const auth =
  require("../middleware/authMiddleware");

const db =
  require("../config/db");

router.get(
  "/:roomId",
  auth,
  async (req, res) => {

    const {
      roomId
    } = req.params;

    const userId =
      req.user.id;

    const result =
      await db.query(
        `
        SELECT
          rm.role,
          r.created_by=$2
          AS is_owner,
          r.code

        FROM room_members rm

        JOIN rooms r
        ON r.id=rm.room_id

        WHERE
          rm.room_id=$1
          AND rm.user_id=$2
        `,
        [
          roomId,
          userId
        ]
      );

    if (
      !result.rows.length
    ) {
      return res
        .status(403)
        .json({
          message:
            "Unauthorized"
        });
    }

    const room =
      result.rows[0];

    const canDownload =
      room.is_owner ||
      room.role === "editor" ||
      room.role === "admin";

    if (!canDownload) {
      return res
        .status(403)
        .json({
          message:
            "Viewer cannot download"
        });
    }

    res.json({
      code: room.code
    });
  }
);

module.exports =
  router;