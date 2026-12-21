import { useState, useMemo } from 'react'

import type { Stock } from '@/types/inventory.types'

const normalizar = (texto: string) =>
    texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const useInventarioFiltros = (inventario: Stock[]) => {

    const [busqueda, setBusqueda] = useState('')
    const [soloRepetidos, setSoloRepetidos] = useState(false)

    const alternarRepetidos = () => {
        setSoloRepetidos(anterior => !anterior)
    }

    // ===== ARTÍCULOS EN DIFERENTES UBICACIONES =====

    const codigosRepetidos = useMemo(() => {

        const ubicacionesPorCodigo = new Map<string, Set<string>>()

        for (const articulo of inventario) {

            const ubicaciones = ubicacionesPorCodigo.get(articulo.codigo)
                ?? new Set<string>()

            ubicaciones.add(articulo.ubicacion)

            ubicacionesPorCodigo.set(articulo.codigo, ubicaciones)
        }

        const repetidos = new Set<string>()

        for (const [codigo, ubicaciones] of ubicacionesPorCodigo) {

            if (ubicaciones.size > 1) {
                repetidos.add(codigo)
            }
        }

        return repetidos

    }, [inventario])

    const totalRepetidos = codigosRepetidos.size

    // ===== FILTRADO DEL INVENTARIO =====

    const inventarioFiltrado = useMemo(() => {

        const terminos = normalizar(busqueda).split(' ').filter(Boolean)

        return inventario.filter(articulo => {

            // Filtro de artículos repetidos
            if (soloRepetidos && !codigosRepetidos.has(articulo.codigo)) {
                return false
            }

            // Si no hay búsqueda, mostramos el artículo
            if (terminos.length === 0) return true

            // Filtro del buscador
            const textoBuscable = normalizar([
                articulo.codigo,
                articulo.ubicacion,
                articulo.section,
                articulo.formato,
                String(articulo.cantidad),
                articulo.estado_etiqueta ? 'buen estado' : 'mal estado'
            ].filter(Boolean).join(' '))

            return terminos.every(t => textoBuscable.includes(t))
        })

    }, [inventario, busqueda, soloRepetidos, codigosRepetidos])

    return {
        busqueda,
        setBusqueda,
        inventarioFiltrado,
        soloRepetidos,
        alternarRepetidos,
        totalRepetidos
    }
}