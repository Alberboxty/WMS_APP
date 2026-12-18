import { pool } from '../db'
import { DB_TABLE_UBICACIONES } from '../config'
import type { RowDataPacket, ResultSetHeader } from 'mysql2'

import {
    generarEtiqueta,
    eliminarEtiqueta
} from '../middlewares/generarEtiqueta'

interface UbicacionPendiente extends RowDataPacket {
    id: number
    codigo: string
}

async function generarEtiquetasUbicaciones(): Promise<void> {
    let generadas = 0
    let errores = 0
    let omitidas = 0

    try {
        const [ubicaciones] = await pool.query<UbicacionPendiente[]>(
            `SELECT id, codigo
             FROM ${DB_TABLE_UBICACIONES}
             WHERE etiqueta IS NULL OR etiqueta = ''
             ORDER BY id ASC`
        )

        console.log(`Ubicaciones pendientes: ${ubicaciones.length}`)

        for (const ubicacion of ubicaciones) {
            let etiqueta: string | null = null

            try {
                etiqueta = await generarEtiqueta(
                    ubicacion.codigo,
                    'ubicaciones'
                )

                const [result] = await pool.query<ResultSetHeader>(
                    `UPDATE ${DB_TABLE_UBICACIONES}
                     SET etiqueta = ?
                     WHERE id = ?
                       AND codigo = ?
                       AND (etiqueta IS NULL OR etiqueta = '')`,
                    [
                        etiqueta,
                        ubicacion.id,
                        ubicacion.codigo
                    ]
                )

                if (result.affectedRows === 0) {
                    await eliminarEtiqueta(etiqueta).catch(console.error)
                    omitidas++
                    continue
                }

                generadas++

                console.log(
                    `Etiqueta generada: ${ubicacion.codigo} -> ${etiqueta}`
                )

            } catch (error) {
                await eliminarEtiqueta(etiqueta).catch(console.error)

                errores++

                console.error(
                    `Error en ubicación ${ubicacion.codigo}:`,
                    error
                )
            }
        }

        console.log('------------------------------')
        console.log('Proceso finalizado')
        console.log(`Etiquetas generadas: ${generadas}`)
        console.log(`Ubicaciones omitidas: ${omitidas}`)
        console.log(`Errores: ${errores}`)

        if (errores > 0) {
            process.exitCode = 1
        }

    } catch (error) {
        console.error('Error al generar las etiquetas:', error)
        process.exitCode = 1

    } finally {
        await pool.end()
    }
}

void generarEtiquetasUbicaciones()