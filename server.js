import dotenv from "dotenv";
import http from "http";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { Server } from "socket.io";
import socketHandler from "./src/sockets/socket.js";
import { initIO } from "./src/utils/socketInstance.js";



dotenv.config();


const PORT = process.env.PORT || 8080;

const httpServer = http.createServer(app);



// Inicializar Socket.io
const io = new Server(httpServer);

initIO(io);
// Conectar lógica de sockets
socketHandler(io);

connectDB();

httpServer.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

export default httpServer;
