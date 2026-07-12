//C:\projects\Collab\frontend\src\context\SocketContext.jsx
import { createContext, useContext } from "react";

export const SocketContext = createContext(null);

export const useSocket = () => {
  return useContext(SocketContext);
};