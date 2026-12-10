import { body, param } from 'express-validator'

export const validarIdUbicacion = param('id')
    .isInt({ min: 1, max: 2147483647 })
    .withMessage('ID de ubicación inválido')
    .toInt()

const validarCodigo = () => body('codigo')
    .isString()
    .withMessage('El código debe ser una cadena de texto')
    .bail()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('El código debe tener entre 1 y 20 caracteres')

const validarSection = () => body('section')
    .optional({ nullable: true })
    .isString()
    .withMessage('La sección debe ser una cadena de texto')
    .bail()
    .trim()
    .isLength({ max: 10 })
    .withMessage('La sección no puede superar los 10 caracteres')
    .customSanitizer(value => value || null)

const validarDescripcion = () => body('descripcion')
    .optional({ nullable: true })
    .isString()
    .withMessage('La descripción debe ser una cadena de texto')
    .bail()
    .trim()
    .isLength({ max: 255 })
    .withMessage('La descripción no puede superar los 255 caracteres')
    .customSanitizer(value => value || null)

const validarLlena = () => body('llena')
    .custom(value => typeof value === 'boolean')
    .withMessage('El estado llena debe ser booleano')

const validarActiva = () => body('activa')
    .custom(value => typeof value === 'boolean')
    .withMessage('El estado activa debe ser booleano')


export const validarAgregarUbicacion = [
    validarCodigo(),
    validarSection(),
    validarDescripcion(),
    validarLlena().optional(),
    validarActiva().optional()
]

export const validarActualizarUbicacion = [
    validarIdUbicacion,
    validarCodigo(),
    validarSection(),
    validarDescripcion(),
    validarLlena(),
    validarActiva()
]

export const validarEstadoLlena = [
    validarIdUbicacion,
    validarLlena()
]

export const validarEstadoActiva = [
    validarIdUbicacion,
    validarActiva()
]