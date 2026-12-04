import type { RefObject } from 'react'

import type {
    EstadoEscaner
} from '@/types/scanner.types'

import {
    useCameraMask
} from '@/hooks/useCameraMask'

import {
    isNativePlatform
} from '@/utils/scanner/platform'


interface ScannerProps {
    estado: EstadoEscaner
    visorRef: RefObject<HTMLElement | null>
}

function Scanner({
    estado,
    visorRef
}: ScannerProps) {
    const activo = estado === 'activo'

    // ACTIVAR MÁSCARA SOLO EN LA APP NATIVA

    useCameraMask(
        visorRef,
        isNativePlatform && activo
    )

    return (
        <section
            ref={visorRef}
            className={
                activo
                    ? 'scanner scanner--active'
                    : 'scanner scanner--inactive'
            }
        >
            {!activo && (
                <p>
                    {estado === 'iniciando'
                        ? 'Iniciando cámara...'
                        : estado === 'cerrando'
                            ? 'Cerrando cámara...'
                            : 'Cámara desactivada'
                    }
                </p>
            )}
        </section>
    )
}


export default Scanner