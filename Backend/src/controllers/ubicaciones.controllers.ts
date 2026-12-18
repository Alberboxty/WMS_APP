import { Request, Response } from "express"
import { pool } from "../db"
import { RowDataPacket, ResultSetHeader } from "mysql2"
import { DB_TABLE_UBICACIONES } from "../config"

import { generarEtiqueta, eliminarEtiqueta } from '../middlewares/generarEtiqueta'

const ubicacionColumns = [
    'id',           // 0
    'codigo',       // 1
    'section',      // 2
    'descripcion',  // 3
    'llena',        // 4
    'activa',       // 5
    'created_at',   // 6
    'updated_at',    // 7
    'etiqueta'      // 8
]

const selectColumns = ubicacionColumns.join(", ")

const formatear = (fila: RowDataPacket) => ({
    ...fila,
    llena: Boolean(fila.llena),
    activa: Boolean(fila.activa)
})

export const obtenerUbicaciones = async (_req: Request, res: Response) => {
    try {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns}
             FROM ${DB_TABLE_UBICACIONES}
             ORDER BY ${ubicacionColumns[1]} ASC,
                      ${ubicacionColumns[2]} ASC`
        )
        return res.status(200).json(rows.map(formatear))
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: 'Error al obtener las ubicaciones' })
    }
}
 
export const obtenerUbicacion = async (req: Request, res: Response) => {
    const { id } = req.params
 
    try {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns} FROM ${DB_TABLE_UBICACIONES} WHERE ${ubicacionColumns [0]} = ?`,
            [id]
        )
 
        const fila = rows[0]
        if (!fila) {
            return res.status(404).json({ error: 'Ubicación no encontrada' })
        }
 
        return res.status(200).json(formatear(fila))
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: 'Error al obtener la ubicación' })
    }
}

export const agregarUbicacion = async (req: Request, res: Response) => {
    const {
        codigo,
        section = null,
        descripcion = null,
        llena = false,
        activa = true
    } = req.body ?? {}

    let etiqueta: string | null = null

    let insertado = false

    try {
        etiqueta = await generarEtiqueta(codigo, 'ubicaciones')

        const [result] = await pool.query<ResultSetHeader>(
            `INSERT INTO ${DB_TABLE_UBICACIONES} (
                ${ubicacionColumns[1]},
                ${ubicacionColumns[2]},
                ${ubicacionColumns[3]},
                ${ubicacionColumns[4]},
                ${ubicacionColumns[5]},
                ${ubicacionColumns[8]}
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                codigo,
                section,
                descripcion,
                llena,
                activa,
                etiqueta
            ]
        )

        insertado = true

        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [result.insertId]
        )

        const fila = rows[0]

        if (!fila) {
            return res.status(500).json({
                error: 'Ubicación creada, pero no se pudo recuperar'
            })
        }

        return res.status(201).json(formatear(fila))

    } catch (error) {
        if (!insertado) {
            await eliminarEtiqueta(etiqueta).catch(console.error)
        }
        if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'La ubicación ya existe'
            })
        }

        console.error(error)

        return res.status(500).json({
            error: 'Error al agregar la ubicación'
        })
    }
}

export const actualizarUbicacion = async (req: Request, res: Response) => {
    const id = Number(req.params.id)

    const {
        codigo,
        section = null,
        descripcion = null,
        llena,
        activa
    } = req.body ?? {}
    let nuevaEtiqueta: string | null = null
    let actualizado = false
    try {
        

        const [actual] = await pool.query<RowDataPacket[]>(
            `SELECT
                ${ubicacionColumns[1]},
                ${ubicacionColumns[8]}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        const ubicacionActual = actual[0]

        if (!ubicacionActual) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        const cambiaCodigo = codigo !== ubicacionActual.codigo

        if (cambiaCodigo || !ubicacionActual.etiqueta) {
            nuevaEtiqueta = await generarEtiqueta(
                codigo,
                'ubicaciones'
            )
        }

         const [result] = await pool.query<ResultSetHeader>(
            `UPDATE ${DB_TABLE_UBICACIONES}
             SET
                ${ubicacionColumns[1]} = ?,
                ${ubicacionColumns[2]} = ?,
                ${ubicacionColumns[3]} = ?,
                ${ubicacionColumns[4]} = ?,
                ${ubicacionColumns[5]} = ?,
                ${ubicacionColumns[8]} = COALESCE(?, ${ubicacionColumns[8]})
             WHERE ${ubicacionColumns[0]} = ?`,
            [
                codigo,
                section,
                descripcion,
                llena,
                activa,
                nuevaEtiqueta,
                id
            ]
        )

        if (result.affectedRows === 0) {
            await eliminarEtiqueta(nuevaEtiqueta).catch(console.error)

            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        actualizado = true

        if (nuevaEtiqueta) {
            await eliminarEtiqueta(
                ubicacionActual.etiqueta
            ).catch(console.error)
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        const fila = rows[0]

        if (!fila) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        return res.status(200).json(formatear(fila))

    } catch (error) {
        if (!actualizado) {
            await eliminarEtiqueta(nuevaEtiqueta).catch(console.error)
        }
        if ((error as { code?: string }).code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'La ubicación ya existe'
            })
        }

        console.error(error)

        return res.status(500).json({
            error: 'Error al actualizar la ubicación'
        })
    }
}

export const cambiarEstadoLlena = async (req: Request, res: Response) => {
    const id = Number(req.params.id)
    const { llena } = req.body ?? {}

    try {
        await pool.query<ResultSetHeader>(
            `UPDATE ${DB_TABLE_UBICACIONES}
             SET ${ubicacionColumns[4]} = ?
             WHERE ${ubicacionColumns[0]} = ?`,
            [llena, id]
        )

        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        const fila = rows[0]

        if (!fila) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        return res.status(200).json(formatear(fila))

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            error: 'Error al cambiar el estado de llenado'
        })
    }
}

export const cambiarEstadoActiva = async (req: Request, res: Response) => {
    const id = Number(req.params.id)
    const { activa } = req.body ?? {}

    try {
        await pool.query<ResultSetHeader>(
            `UPDATE ${DB_TABLE_UBICACIONES}
             SET ${ubicacionColumns[5]} = ?
             WHERE ${ubicacionColumns[0]} = ?`,
            [activa, id]
        )

        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${selectColumns}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        const fila = rows[0]

        if (!fila) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        return res.status(200).json(formatear(fila))

    } catch (error) {
        console.error(error)

        return res.status(500).json({
            error: 'Error al cambiar el estado de activación'
        })
    }
}

export const eliminarUbicacion = async (req: Request, res: Response) => {
    const id = Number(req.params.id)

    try {
        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT ${ubicacionColumns[8]}
             FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        const fila = rows[0]

        if (!fila) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        const [result] = await pool.query<ResultSetHeader>(
            `DELETE FROM ${DB_TABLE_UBICACIONES}
             WHERE ${ubicacionColumns[0]} = ?`,
            [id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Ubicación no encontrada'
            })
        }

        await eliminarEtiqueta(fila.etiqueta).catch(console.error)

        return res.status(200).json({
            message: 'Ubicación eliminada correctamente',
            id
        })

    } catch (error) {
        if ((error as { code?: string }).code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                error: 'No se puede eliminar una ubicación con registros asociados'
            })
        }

        console.error(error)

        return res.status(500).json({
            error: 'Error al eliminar la ubicación'
        })
    }
}