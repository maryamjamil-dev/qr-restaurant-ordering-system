import { io } from "socket.io-client";

const url = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api$/, "");

export const createSocket = () => io(url);