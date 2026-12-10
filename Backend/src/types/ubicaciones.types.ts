export interface Ubicacion {
    id: number
    codigo: string
    section: string | null
    descripcion: string | null
    llena: boolean
    activa: boolean
    created_at: string
    updated_at: string
}

export interface CrearUbicacionDTO {
    codigo: string
    section?: string | null
    descripcion?: string | null
    llena?: boolean
    activa?: boolean
}

export interface ActualizarUbicacionDTO {
    codigo: string
    section: string | null
    descripcion: string | null
    llena: boolean
    activa: boolean
}

export interface CambiarEstadoLlenaDTO {
    llena: boolean
}

export interface CambiarEstadoActivaDTO {
    activa: boolean
}