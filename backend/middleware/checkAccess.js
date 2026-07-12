//backend>middleware>checkAccess.js

const bcrypt = require("bcryptjs");
const db = require("../config/db");

const checkAccess = async (req, res, next) => {
  const { roomId } = req.params;
  const { role } = req.query;
  const { password } = req.body || {};

  try {
    const result = await db.query(
      "SELECT id, password_hash FROM rooms WHERE id=$1",
      [roomId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    const room = result.rows[0];

    switch (role) {
      case "view":
        req.canEdit = false;
        return next();

      case "edit":
        req.canEdit = true;
        return next();

      case "protected": {
        if (!password) {
          return res.status(401).json({
            message: "Password required",
          });
        }

        const valid = await bcrypt.compare(
          password,
          room.password_hash
        );

        if (!valid) {
          return res.status(403).json({
            message: "Invalid password",
          });
        }

        req.canEdit = true;
        return next();
      }

      default:
        return res.status(400).json({
          message: "Invalid room role",
        });
    }
  } catch (err) {
    console.error("Access middleware error:", err.message);

    return res.status(500).json({
      error: "Access validation failed",
    });
  }
};

module.exports = checkAccess;