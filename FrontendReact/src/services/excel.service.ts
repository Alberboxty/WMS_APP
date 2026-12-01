import * as XLSX from 'xlsx'

import type { Stock, CreateArticuloDTO } from '@/types/inventory.types'

const COLUMNAS = ['Código', 'Ubicación', 'Sección', 'Cantidad', 'Formato', 'Estado etiqueta']

export const generarExcel = (inventario: Stock[]): string => {
    // 1. Cada Stock se convierte en una fila con cabeceras en español
    const filas = inventario.map(a => ({
        'Código': a.codigo,
        'Ubicación': a.ubicacion,
        'Sección': a.section ?? '',
        'Cantidad': a.cantidad,
        'Formato': a.formato ?? '',
        'Estado etiqueta': a.estado_etiqueta ? 'Buen estado' : 'Mal estado'
    }))

    // 2. Las filas se convierten en una hoja (header fija el orden de columnas)
    const hoja = XLSX.utils.json_to_sheet(filas, { header: COLUMNAS })

    // 3. Ancho de columnas
    hoja['!cols'] = COLUMNAS.map(() => ({ wch: 18 }))

    // 4. La hoja se mete en un libro
    const libro = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(libro, hoja, 'Inventario')

    // 5. El libro se serializa como base64
    return XLSX.write(libro, { type: 'base64', bookType: 'xlsx' })
}

// IMPORTAR
const normalizarCabecera = (valor: string) =>
    valor.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()

const interpretarEstado = (valor: unknown): boolean => {
    if (typeof valor === 'boolean') return valor
    if (typeof valor === 'number') return valor === 1

    const texto = String(valor ?? '').trim().toLowerCase()

    return ['1', 'true', 'si', 'sí', 'buen estado', 'correcto'].includes(texto)
}

export const leerExcel = async (archivo: File): Promise<CreateArticuloDTO[]> => {
    const buffer = await archivo.arrayBuffer()

    const libro = XLSX.read(buffer, { type: 'array' })

    const primeraHoja = libro.Sheets[libro.SheetNames[0]]

    if (!primeraHoja) {
        throw new Error('El archivo Excel no contiene ninguna hoja')
    }

    const filas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        primeraHoja,
        { defval: '', raw: true }
    )

    if (filas.length === 0) {
        throw new Error('El archivo Excel está vacío')
    }

    const articulos = filas.map((fila, index) => {
        // Normalizamos los nombres de las columnas
        const datos: Record<string, unknown> = {}

        for (const [clave, valor] of Object.entries(fila)) {
            datos[normalizarCabecera(clave)] = valor
        }

        const codigo = String(datos['codigo'] ?? '').trim()
        const ubicacion = String(datos['ubicacion'] ?? '').trim()

        if (!codigo || !ubicacion) {
            throw new Error(`Fila ${index + 2}: código y ubicación son obligatorios`)
        }

        const cantidadTexto = datos['cantidad']
        const cantidad = cantidadTexto === '' ? 0 : Number(cantidadTexto)

        if (!Number.isInteger(cantidad) || cantidad < 0) {
            throw new Error(`Fila ${index + 2}: cantidad inválida`)
        }

        return {
            codigo,
            ubicacion,
            section: String(datos['seccion'] ?? '').trim() || null,
            cantidad,
            formato: String(datos['formato'] ?? '').trim() || null,
            estado_etiqueta: interpretarEstado(datos['estado etiqueta'])
        }
    })

    return articulos
}