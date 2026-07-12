//backend>controllers>roomController.js
const db = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

// CREATE ROOM
exports.createRoom = async (req, res) => {
  try {
    const { name } = req.body;
    const ownerId = req.user.id;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Room name required",
      });
    }

    const inviteToken =
      crypto.randomBytes(12).toString("hex");

    const result = await db.query(
      `
      INSERT INTO rooms
      (
        name,
        created_by,
        invite_token
      )
      VALUES
      (
        $1,
        $2,
        $3
      )
      RETURNING *
      `,
      [
        name.trim(),
        ownerId,
        inviteToken,
      ]
    );

    const room = result.rows[0];

    await db.query(
      `
      INSERT INTO room_members
      (
        room_id,
        user_id,
        role
      )
      VALUES
      (
        $1,
        $2,
        'admin'
      )
      `,
      [
        room.id,
        ownerId,
      ]
    );

    res.status(201).json({
      roomId: room.id,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// JOIN VIA INVITE TOKEN
exports.joinByToken = async (req, res) => {
  try {
    const userId = req.user.id;

    const { token } = req.params;

    const {
      role,
      password,
    } = req.body;

    const roomResult =
      await db.query(
        `
        SELECT *
        FROM rooms
        WHERE invite_token=$1
        `,
        [token]
      );

    if (!roomResult.rows.length) {
      return res.status(404).json({
        message: "Invalid invite link",
      });
    }

    const room =
      roomResult.rows[0];

    let assignedRole;

    if (role === "view") {
      assignedRole = "viewer";
    }
    else if (
      role === "edit"
    ) {
      assignedRole = "editor";
    }
    else if (
      role === "protected"
    ) {
      if (!room.password_hash) {
        return res.status(403).json({
          message:
            "Protected access not configured",
        });
      }

      if (!password) {
        return res.status(401).json({
          message:
            "Password required",
        });
      }

      const valid =
        await bcrypt.compare(
          password,
          room.password_hash
        );

      if (!valid) {
        return res.status(403).json({
          message:
            "Invalid password",
        });
      }

      assignedRole =
        "editor";
    }
    else {
      return res.status(400).json({
        message:
          "Invalid invite type",
      });
    }

    await db.query(
      `
      INSERT INTO room_members
      (
        room_id,
        user_id,
        role
      )
      VALUES
      (
        $1,
        $2,
        $3
      )
      ON CONFLICT
      (
        room_id,
        user_id
      )
      DO NOTHING
      `,
      [
        room.id,
        userId,
        assignedRole,
      ]
    );

    res.json({
      roomId: room.id,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// GET USER ROOMS
exports.getUserRooms = async (
  req,
  res
) => {
  try {
    const userId =
      req.user.id;

    const result =
      await db.query(
        `
        SELECT
          r.id,
          r.name,
          rm.role,
          r.created_by=$1
          AS is_owner

        FROM rooms r

        JOIN room_members rm
        ON rm.room_id=r.id

        WHERE rm.user_id=$1

        ORDER BY r.id DESC
        `,
        [userId]
      );

    res.json(
      result.rows
    );

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};


//get room by id
exports.getRoomById = async (req, res) => {
  try {

    const { roomId } = req.params;
    const userId = req.user.id;

    const result = await db.query(
      `
      SELECT
        r.id,
        r.name,
        r.created_by,
        r.invite_token,

        rm.role,

        r.created_by = $2
        AS is_owner

      FROM rooms r

      JOIN room_members rm
      ON rm.room_id = r.id

      WHERE
        r.id = $1
        AND rm.user_id = $2
      `,
      [roomId, userId]
    );

    if (!result.rows.length) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    const room = result.rows[0];

    const isOwner =
      room.is_owner;

    const isAdmin =
      room.role === "admin";

    const isEditor =
      room.role === "editor";

    const permissions = {
      canEdit:
        isOwner ||
        isAdmin ||
        isEditor,

      canRun: true,

      canChat:
        isOwner ||
        isAdmin ||
        isEditor,

      canDownload:
        isOwner ||
        isAdmin ||
        isEditor,

      canShare:
        isOwner,
    };

    res.json({
      id: room.id,
      name: room.name,
      role: room.role,
      isOwner,
      permissions,
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Internal server error",
    });
  }
};

exports.updateSharePassword = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;
    const { password } = req.body;

    if (!password || password.length < 4) {
      return res.status(400).json({ message: "Password must be at least 4 characters" });
    }

    const owner = await db.query(
      "SELECT 1 FROM rooms WHERE id=$1 AND created_by=$2",
      [roomId, userId]
    );

    if (!owner.rows.length) {
      return res.status(403).json({ message: "Only the room owner can set the share password" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await db.query(
      "UPDATE rooms SET password_hash=$1 WHERE id=$2",
      [passwordHash, roomId]
    );

    res.json({ message: "Share password updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getInviteToken =
async (
  req,
  res
) => {
  try {
    const {
      roomId,
    } = req.params;

    const ownerId =
      req.user.id;

    const result =
      await db.query(
        `
        SELECT invite_token
        FROM rooms
        WHERE
        id=$1
        AND created_by=$2
        `,
        [
          roomId,
          ownerId,
        ]
      );

    if (
      !result.rows.length
    ) {
      return res.status(403).json({
        message:
          "Only owner can share",
      });
    }

    res.json({
      inviteToken:
        result.rows[0]
          .invite_token,
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
