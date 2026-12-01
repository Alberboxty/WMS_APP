
import { http } from './http'

import type {
    Stock,
    CreateArticuloDTO,
    ResultadoImportacion,
    ModoImport,
    
} from '@/types/inventory.types'

const INVENTORY_URL = '/admin/almacen'

export const obtenerInventario = async (): Promise<Stock[]> => {
    const { data } = await http.get<Stock[]>(INVENTORY_URL)
    return data
}

export const obtenerArticulo = async (id: number): Promise<Stock> => {
    const { data } = await http.get<Stock>(`${INVENTORY_URL}/${id}`)
    return data
}

export const agregarArticulo = async (articulo: CreateArticuloDTO) => {
    const { data } = await http.post(INVENTORY_URL, articulo)
    return data
}


export const importarArticulos = async (
    articulos: CreateArticuloDTO[],
    modo: ModoImport,
    onProgress?: (procesados: number, total: number) => void
): Promise<ResultadoImportacion> => {

    const TAMANO_BLOQUE = 1000

    const resultado: ResultadoImportacion = {
        creados: 0,
        actualizados: 0,
        errores: []
    }

    for (let i = 0; i < articulos.length; i += TAMANO_BLOQUE) {

        const bloque = articulos.slice(i, i + TAMANO_BLOQUE)

        const { data } = await http.post<ResultadoImportacion>(
            `${INVENTORY_URL}/importar`,
            {
                articulos: bloque,
                modo
            }
        )

        resultado.creados += data.creados
        resultado.actualizados += data.actualizados

        resultado.errores.push(
            ...data.errores.map(error => ({
                ...error,
                fila: error.fila + i
            }))
        )

        onProgress?.(
            Math.min(i + bloque.length, articulos.length),
            articulos.length
        )
    }

    return resultado
}



export const actualizarArticulo = async ( id: number, articulo: CreateArticuloDTO) => {
    const { data } = await http.put(`${INVENTORY_URL}/${id}`, articulo)
    return data
}

export const cambiarEstadoEtiqueta = async (id: number, estado: boolean) => {
    const { data } = await http.patch(
        `${INVENTORY_URL}/${id}/etiqueta`,
        { estado_etiqueta: estado }
    )
    return data
}

export const eliminarArticulo = async (id: number) => {
    const { data } = await http.delete(`${INVENTORY_URL}/${id}`)
    return data
}
