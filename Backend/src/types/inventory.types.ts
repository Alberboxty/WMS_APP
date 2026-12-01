export type ModoImport = 'sumar' | 'reemplazar'

export interface ArticuloDTO {
    ubicacion: string
    codigo: string
    cantidad?: number
    formato?: string | null
    estado_etiqueta?: boolean
    section?: string | null
}