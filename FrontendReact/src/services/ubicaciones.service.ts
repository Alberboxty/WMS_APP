import { http } from '@/services/http'

import type {
    Ubicacion,
    CrearUbicacionDTO,
    ActualizarUbicacionDTO
} from '@/types/ubicaciones.types'

const UBICACIONES_URL = '/admin/ubicaciones'


// Obtener todas las ubicaciones
export const obtenerUbicaciones = async (): Promise<Ubicacion[]> => {
    const { data } = await http.get<Ubicacion[]>(UBICACIONES_URL)

    return data
}


// Crear una ubicación
export const agregarUbicacion = async (
    datos: CrearUbicacionDTO
): Promise<Ubicacion> => {
    const { data } = await http.post<Ubicacion>(
        UBICACIONES_URL,
        datos
    )

    return data
}

export const actualizarUbicacion = async (
    id: number,
    datos: ActualizarUbicacionDTO
): Promise<Ubicacion> => {
    const { data } = await http.put<Ubicacion>(
        `${UBICACIONES_URL}/${id}`,
        datos
    )

    return data
}

export const cambiarEstadoLlena = async (
    id: number,
    llena: boolean
): Promise<Ubicacion> => {

    const { data } = await http.patch<Ubicacion>(
        `${UBICACIONES_URL}/${id}/llena`,
        { llena }
    )

    return data
}


export const cambiarEstadoActiva = async (
    id: number,
    activa: boolean
): Promise<Ubicacion> => {

    const { data } = await http.patch<Ubicacion>(
        `${UBICACIONES_URL}/${id}/activa`,
        { activa }
    )

    return data
}