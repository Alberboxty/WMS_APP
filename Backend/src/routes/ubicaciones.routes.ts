import express from "express"

import { 
    obtenerUbicaciones,
    obtenerUbicacion,
    agregarUbicacion,
    actualizarUbicacion,
    cambiarEstadoLlena,
    cambiarEstadoActiva,
    eliminarUbicacion

} from "../controllers/ubicaciones.controllers"

import {
    validarIdUbicacion,
    validarAgregarUbicacion,
    validarActualizarUbicacion,
    validarEstadoLlena,
    validarEstadoActiva
} from '../validators/ubicaciones.validators'

import { validarCampos } from '../middlewares/validation.middleware'

const router = express.Router()

router.get('/', obtenerUbicaciones)
router.get('/:id', validarIdUbicacion, validarCampos, obtenerUbicacion)
router.post('/', validarAgregarUbicacion, validarCampos, agregarUbicacion)
// router.post('/importar', importarUbicaciones)
router.put('/:id', validarActualizarUbicacion, validarCampos, actualizarUbicacion)
router.patch('/:id/llena', validarEstadoLlena, validarCampos, cambiarEstadoLlena)

router.patch('/:id/activa', validarEstadoActiva, validarCampos, cambiarEstadoActiva)

router.delete('/:id', validarIdUbicacion, validarCampos, eliminarUbicacion)

export default router