let ioInstance;

export const initIO = (io) => {
    ioInstance = io;
};

export const getIO = () => {
    if (!ioInstance) {
        throw new Error("Socket.io no ha sido inicializado");
    }
    return ioInstance;
};
