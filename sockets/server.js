const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();

const server = http.createServer(app);

//initiate socket.io and attach it to http server
const io = socketIo(server);

app.use(express.static('public'));

const users = new Set();

io.on("connection", (socket) => {
    console.log("A user is connected");

    //handle users when they will join the chat
    socket.on("join", (username) => {
        users.add(username);
        socket.username = username;

        //Broadcast a message that a new user is joined
        io.emit("userjoined", username);

        //send the updated users list to all users
        io.emit("userList", Array.from(users.values()))
    })

    //Handle incoming chat message
    socket.on('chatmessage', (message) => {
        io.emit('chatmessage', message)
    })

    //Handle user disconnection
    socket.on('disconnect', () => {
        console.log("User disconnected");
        users.forEach(user => {
            if (user === socket.username) {
                users.delete(user);
                io.emit('userLeft', user);
                io.emit('userList', Array.from(users));
            }
        });
    });
});

server.listen(3000, () => {
    console.log("Server is listening on port 3000");
});