//backend>routes>roomRoutes.js

const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");
const authMiddleware = require("../middleware/authMiddleware");

// create room
router.post("/", authMiddleware, roomController.createRoom);

// join via invite link
router.post("/join/:token", authMiddleware, roomController.joinByToken);

// get all rooms for logged-in user
router.get("/", authMiddleware, roomController.getUserRooms);

// set password for protected edit links
router.put("/:roomId/share-password", authMiddleware, roomController.updateSharePassword);

//get room by id
router.get("/:roomId", authMiddleware, roomController.getRoomById);

router.get(
  "/:roomId/invite",
  authMiddleware,
  roomController.getInviteToken
);

module.exports= router;
