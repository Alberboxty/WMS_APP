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
    section?: string | null
    descripcion?: string | null
    llena: boolean
    activa: boolean
}

export interface FormularioUbicacion {
    codigo: string
    section: string
    descripcion: string
    llena: boolean
    activa: boolean
}

export type ModoFormulario = 'crear' | 'editar'

export interface CambiosUbicacion {
    llena?: boolean
    activa?: boolean
}