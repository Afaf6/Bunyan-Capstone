const jwt = require("jsonwebtoken");
const socketAuthMidelware = require = (socket, next) => {
    try{
        // Get Token From Socket Handshake
        const token = socket.handshake.headers.token;
        if (!token) return next(new Error("Not Found Tocken"));
        // verify Token
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = payload.id;
        socket.role = payload.role;
        // next
        next();
    } catch (error) {
        return next(new Error("Not Found Tocken"));
    }
};

const socketChatController = (io) => {
    //use Middleware
        io.use(socketAuthMidelware);
    // Create Connection
        io.on("connection", (socket) => {
            console.log(`user id ${socket.userId} & ${socket,role}  is Connected`);

            if (socket.role === "admin") {
                socket.join("admins_room")
            } else if (socket.role === "user") {
                socket.join(`user_room_${socket.userId}`)
            }

            // User Send Message To Admin
            socket.on("send_message", (data) => {
                io.to("admins_room").emit("receiveAdminMsg", {
                    text: data.text,
                    userId: socket.userId
                })
            })

            //Admin Send Message To User
            socket.on("send_message_to_user", (data) => {
                io.to(`user_room_${data.userId}`).emit("receiveUserMsg", {
                    text: data.text,
                    userId: data.userId
                })
            })  
        })
}
module.exports = socketChatController;