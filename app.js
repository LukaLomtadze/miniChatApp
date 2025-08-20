import express from "express"
import dotenv from "dotenv"
import path, {dirname} from "path"
import { fileURLToPath } from "url";
import { Server } from "socket.io"

dotenv.config()

const app = express();
const PORT = process.env.PORT || 4040

const __dirname = dirname(fileURLToPath(import.meta.url))

const server = app.listen(PORT, async() => {
    console.log("Server started on localhost:", PORT)
})

app.use(express.static(path.join(__dirname, 'public')))

const io = new Server(server)

let socketsConnected = new Set()

io.on("connection", (socket) => {
    onConnect(socket)
})

const onConnect = (socket) => {
    console.log("User Connected: ", socket.id)
    socketsConnected.add(socket.id)

    io.emit('clients-total', socketsConnected.size)

    socket.on("disconnect",  () => {
        console.log("User Disconnected", socket.id)
        socketsConnected.delete(socket.id)
        io.emit('clients-total', socketsConnected.size)
    })

    socket.on("message", (data) => {
        console.log(data)
        socket.broadcast.emit('chat-message', data)
    })
}
