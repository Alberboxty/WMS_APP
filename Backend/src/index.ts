import express from 'express'

import https from 'https'
import fs from 'fs'

import authRoutes from './routes/auth.routes'
import adminRoutes from "./routes/admin.routes"
import mailerRoutes from "./routes/mailer.routes"
import forgottenPassRoutes from "./routes/forgottenPass.routes"


import morgan from 'morgan';
import cors from 'cors';

import { PORT, IP } from './config'

import { test } from './dbtest';

import cookieParser from 'cookie-parser'

import {emailTest} from "../src/middlewares/mailer.middleware"

const origenesPermitidos = [
    'http://localhost:5173',   // Vite en desarrollo
    'http://localhost',        // APK con androidScheme: 'http'
    'https://localhost'        // APK con el esquema por defecto (https)
    // 'https://tu-web-real'   // el dominio de tu web publicada, si lo hay
]

const options = {
    key: fs.readFileSync(process.env.SSL_KEY!),     // tu clave privada
    cert: fs.readFileSync(process.env.SSL_CERT!),   // fullchain.pem
}

const app = express()

app.use(express.urlencoded({
    extended: true,
    limit: '5mb'
}))

app.use(express.json({ limit: '5mb' })) //Middleware que transforma el req.body a un JSON.


app.use(cors({
    origin: origenesPermitidos,
    credentials: true
}))

app.use(cookieParser())

app.use(morgan('dev'))

console.log(test)

app.get('/ping', (_req, res) => {
    console.log('alguien hizo ping aquí')
    res.send('pong')
})

app.use('/auth', authRoutes)

app.use("/admin", adminRoutes)

app.get("/mailertest", emailTest)
app.use("/mailer", mailerRoutes)
app.use("/recoveryPass", forgottenPassRoutes)

https.createServer(options, app).listen(PORT, ()=> {
    console.log(`El server se inicia en http://${IP}:${PORT}`)
})