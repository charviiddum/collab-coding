//backend>socket>editorSocket.js

const db = require("../config/db");
const EVENTS = require("./constants");

const roomAccess = new Map();

const registerEditorSocket = (io, socket) => {

  socket.on(EVENTS.JOIN_ROOM, async (roomId) => {
    try {

      const result = await db.query(
        `
        SELECT
          rm.role,
          r.created_by = $2 AS is_owner,
          r.code

        FROM room_members rm

        JOIN rooms r
        ON r.id = rm.room_id

        WHERE
          rm.room_id = $1
          AND rm.user_id = $2
        `,
        [
          roomId,
          socket.user.id
        ]
      );

      if (!result.rows.length) {
        socket.emit("room_error", {
          message: "Unauthorized"
        });
        return;
      }

      const room = result.rows[0];

      const canEdit =
        room.is_owner ||
        room.role === "editor" ||
        room.role === "admin";

      if (!roomAccess.has(socket.id)) {
        roomAccess.set(
          socket.id,
          new Map()
        );
      }

      roomAccess
        .get(socket.id)
        .set(
          String(roomId),
          { canEdit }
        );

      socket.emit(
        EVENTS.LOAD_CODE,
        {
          code: room.code || "",
          permissions: {
            canEdit,
            canRun: true,
            canChat: canEdit,
            canDownload: canEdit,
            canShare: room.is_owner
          }
        }
      );

    } catch (err) {
      console.error(
        "JOIN_ROOM error:",
        err.message
      );
    }
  });

  socket.on(
    EVENTS.CODE_CHANGE,
    async ({ roomId, code }) => {

      try {

        const access =
          roomAccess
            .get(socket.id)
            ?.get(String(roomId));

        if (!access?.canEdit) {

          socket.emit(
            "code_error",
            {
              message:
                "Viewers cannot edit"
            }
          );

          return;
        }

        await db.query(
          `
          UPDATE rooms
          SET code=$1
          WHERE id=$2
          `,
          [
            code,
            roomId
          ]
        );

        socket
          .to(roomId)
          .emit(
            EVENTS.CODE_UPDATE,
            code
          );

      } catch (err) {

        console.error(
          "CODE_CHANGE error:",
          err.message
        );
      }
    }
  );

  socket.on("disconnect", () => {
    roomAccess.delete(socket.id);
  });
};

module.exports = registerEditorSocket;