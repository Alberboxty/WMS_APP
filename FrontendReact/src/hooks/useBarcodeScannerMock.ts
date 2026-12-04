import { useState, useRef } from 'react'

import type {
    Resultado,
    EstadoEscaner,
    RangoZoom
} from '@/types/scanner.types'


const RANGO_ZOOM: RangoZoom = {
    min: 1,
    max: 5
}


export const useBarcodeScannerMock = () => {

    // REFERENCIA DEL VISOR

    const visorRef = useRef<HTMLElement>(null)


    // ESTADOS

    const [estado, setEstado] =
        useState<EstadoEscaner>('inactivo')

    const [resultado, setResultado] =
        useState<Resultado | null>(null)

    const [error, setError] =
        useState<string | null>(null)

    const [permisoDenegado, setPermisoDenegado] =
        useState(false)

    const [zoom, setZoom] =
        useState(1)

    const [linterna, setLinterna] =
        useState(false)


    // ESTADOS DERIVADOS

    const escaneando = estado === 'activo'

    const iniciando = estado === 'iniciando'

    const cerrando = estado === 'cerrando'

    const rango = escaneando ? RANGO_ZOOM : null

    const tieneLinterna = escaneando


    // PORCENTAJE DEL ZOOM

    const porcentajeZoom =
        ((zoom - RANGO_ZOOM.min) /
        (RANGO_ZOOM.max - RANGO_ZOOM.min)) * 100


    // ABRIR ESCÁNER

    const abrirEscaner = async () => {

        setResultado(null)

        setError(null)

        setPermisoDenegado(false)

        setZoom(1)

        setLinterna(false)

        setEstado('activo')

    }


    // CERRAR ESCÁNER

    const cerrarEscaner = async () => {

        setEstado('inactivo')

        setZoom(1)

        setLinterna(false)

    }


    // CAMBIAR ZOOM

    const cambiarZoom = async (valor: number) => {

        const nuevoZoom = Math.min(
            RANGO_ZOOM.max,
            Math.max(RANGO_ZOOM.min, valor)
        )

        setZoom(nuevoZoom)

    }


    // ALTERNAR LINTERNA

    const alternarLinterna = async () => {

        setLinterna(anterior => !anterior)

    }


    // ABRIR AJUSTES SIMULADOS

    const abrirAjustes = async () => {

        setPermisoDenegado(false)

    }


    // SIMULAR DETECCIÓN

    const simularDeteccion = () => {

        if (!escaneando) return

        setResultado({

            valor: '8412345678905',

            formato: 'EAN_13'

        })

    }


    // SIMULAR ERROR

    const simularError = () => {

        setError(
            'Error simulado al acceder a la cámara.'
        )

    }


    // SIMULAR PERMISO DENEGADO

    const simularPermisoDenegado = () => {

        setEstado('inactivo')

        setPermisoDenegado(true)

        setLinterna(false)

        setZoom(1)

    }


    return {

        visorRef,

        estado,

        escaneando,

        iniciando,

        cerrando,

        resultado,

        error,

        permisoDenegado,

        rango,

        zoom,

        porcentajeZoom,

        tieneLinterna,

        linterna,

        abrirEscaner,

        cerrarEscaner,

        cambiarZoom,

        alternarLinterna,

        abrirAjustes,

        simularDeteccion,

        simularError,

        simularPermisoDenegado

    }

}