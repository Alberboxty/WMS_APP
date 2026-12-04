import { useLayoutEffect } from 'react'

import type { RefObject } from 'react'

import {
    obtenerDimensionesVisor
} from '@/utils/scanner/cameraViewport'


export function useCameraMask(
    visorRef: RefObject<HTMLElement | null>,
    activo: boolean
) {

    useLayoutEffect(() => {
        if (!activo) return
        const visor = visorRef.current
        const root = document.getElementById('root')
        const html = document.documentElement
        if (!visor || !root) return
        let frame = 0

        // ACTUALIZAR POSICIÓN DEL RECORTE

        const actualizarMascara = () => {
            if (
                visor.clientWidth <= 0 ||
                visor.clientHeight <= 0
            ) return

            const viewport =
                obtenerDimensionesVisor(visor)

            const rootRect =
                root.getBoundingClientRect()

            // POSICIÓN RELATIVA AL ROOT
            const x =
                viewport.x - rootRect.left

            const y =
                viewport.y - rootRect.top

            // DIMENSIONES DEL RECORTE
            html.style.setProperty(
                '--camera-x',
                `${x}px`
            )

            html.style.setProperty(
                '--camera-y',
                `${y}px`
            )

            html.style.setProperty(
                '--camera-width',
                `${viewport.width}px`
            )

            html.style.setProperty(
                '--camera-height',
                `${viewport.height}px`
            )

            // POSICIÓN DEL VISOR EN PANTALLA

            html.style.setProperty(
                '--camera-screen-x',
                `${viewport.x}px`
            )

            html.style.setProperty(
                '--camera-screen-y',
                `${viewport.y}px`
            )

            html.classList.add('camera-mask-active')
        }

        // SINCRONIZAR POSICIÓN Y TAMAÑO

        const sincronizar = () => {
            actualizarMascara()
            frame = requestAnimationFrame(sincronizar)
        }

        sincronizar()

        // LIMPIAR AL CERRAR LA CÁMARA

        return () => {
            cancelAnimationFrame(frame)
            html.classList.remove('camera-mask-active')

            const propiedades = [
                '--camera-x',
                '--camera-y',
                '--camera-width',
                '--camera-height',
                '--camera-screen-x',
                '--camera-screen-y'
            ]

            propiedades.forEach(propiedad => {
                html.style.removeProperty(propiedad)
            })
        }
    }, [visorRef, activo])
}