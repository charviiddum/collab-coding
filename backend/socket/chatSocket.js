//backend>socket>chatSocket.js

const db = require("../config/db");
const EVENTS = require("./constants");

const registerChatSocket = (
  io,
  socket
) => {

  socket.on(
    EVENTS.SEND_MESSAGE,
    async ({
      roomId,
      content,
      replyToId
    }) => {

      try {

        const result =
          await db.query(
            `
            SELECT
              rm.role,
              r.created_by=$2
              AS is_owner

            FROM room_members rm

            JOIN rooms r
            ON r.id=rm.room_id

            WHERE
              rm.room_id=$1
              AND rm.user_id=$2
            `,
            [
              roomId,
              socket.user.id
            ]
          );

        if (!result.rows.length) {
          return;
        }

        const member =
          result.rows[0];

        const canChat =
          member.is_owner ||
          member.role === "editor" ||
          member.role === "admin";

        if (!canChat) {

          socket.emit(
            "chat_error",
            {
              message:
                "Viewers cannot use chat"
            }
          );

          return;
        }

        const saved =
          await db.query(
            `
            INSERT INTO messages
            (
              room_id,
              user_id,
              content,
              reply_to_id
            )
            VALUES
            (
              $1,
              $2,
              $3,
              $4
            )
            RETURNING *
            `,
            [
              roomId,
              socket.user.id,
              content,
              replyToId || null
            ]
          );

        const message =
          saved.rows[0];

        io.to(roomId).emit(
          EVENTS.RECEIVE_MESSAGE,
          {
            id: message.id,
            username:
              socket.user.username,
            content:
              message.content,
            created_at:
              message.created_at
          }
        );

      } catch (err) {

        console.error(
          "CHAT ERROR:",
          err.message
        );
      }
    }
  );
};

module.exports =
  registerChatSocket;