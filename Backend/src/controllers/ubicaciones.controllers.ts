import { Request, Response } from "express"
import { pool } from "../db"
import { RowDataPacket, ResultSetHeader } from "mysql2"
import { DB_TABLE_UBICACIONES } from "../config"

const ubicacionColumns = [
    'id',           // 0
    'codigo',       // 1
    'section',      // 2
    'descripcion',  // 3
    'llena',        // 4
    'activa',       // 5
    'created_at',   // 6
    'updated_at'    // 7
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

    try {
        const [result] = await pool.query<ResultSetHeader>(
            `INSERT INTO ${DB_TABLE_UBICACIONES} (
                ${ubicacionColumns[1]},
                ${ubicacionColumns[2]},
                ${ubicacionColumns[3]},
                ${ubicacionColumns[4]},
                ${ubicacionColumns[5]}
            ) VALUES (?, ?, ?, ?, ?)`,
            [
                codigo,
                section,
                descripcion,
                llena,
                activa
            ]
        )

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

    try {
        await pool.query<ResultSetHeader>(
            `UPDATE ${DB_TABLE_UBICACIONES}
             SET
                ${ubicacionColumns[1]} = ?,
                ${ubicacionColumns[2]} = ?,
                ${ubicacionColumns[3]} = ?,
                ${ubicacionColumns[4]} = ?,
                ${ubicacionColumns[5]} = ?
             WHERE ${ubicacionColumns[0]} = ?`,
            [
                codigo,
                section,
                descripcion,
                llena,
                activa,
                id
            ]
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