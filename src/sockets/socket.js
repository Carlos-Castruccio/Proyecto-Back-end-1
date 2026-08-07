export default function socketHandler(io) {
    io.on("connection", (socket) => {
        console.log("Cliente conectado:", socket.id);

        // Evento para actualizar productos en tiempo real
        socket.on("productUpdated", () => {
            io.emit("refreshProducts");
        });

        socket.on("disconnect", () => {
            console.log("Cliente desconectado:", socket.id);
        });
    });
}
