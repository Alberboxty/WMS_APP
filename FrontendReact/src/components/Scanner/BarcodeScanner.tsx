import '@/assets/scss/Scanner/BarcodeScanner.scss'
import { useEffect, useRef } from 'react'
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner'
import { useBarcodeScannerMock } from '@/hooks/useBarcodeScannerMock'
import { isNativePlatform } from '@/utils/scanner/platform'
import { copiarTexto } from '@/services/scanner/clipboard.service'

import type {
    BarcodeScannerProps,
    Resultado
} from '../../types/scanner.types'


import Scanner from './Scanner'
import ScannerActions from './ScannerActions'
import ZoomControl from './ZoomControl'
import TorchButton from './TorchButton'
import ScanResult from './ScanResult'
import Notice from './Notice'

// MODO SIMULACIÓN

const modoSimulacion =
    import.meta.env.DEV &&
    import.meta.env.VITE_SCANNER_PREVIEW === 'true' &&
    !isNativePlatform


// TIPO DEL CONTROLADOR DEL ESCÁNER

type ScannerController =
    ReturnType<typeof useBarcodeScanner> |
    ReturnType<typeof useBarcodeScannerMock>


interface ScannerViewProps extends BarcodeScannerProps {
    scanner: ScannerController
    simulacion?: boolean
}


// INTERFAZ COMPARTIDA DEL ESCÁNER

function BarcodeScannerView({
    scanner,
    simulacion = false,
    onDetectar,
    mostrarResultado = true,
    cerrarAlDetectar = false
}: ScannerViewProps) {
    const ultimoResultado =
        useRef<Resultado | null>(null)

    const resultadoPendiente =
        useRef<Resultado | null>(null)


    // GESTIONAR RESULTADO DETECTADO

    useEffect(() => {

        const resultado = scanner.resultado

        if (!resultado) return

        if (ultimoResultado.current === resultado) return

        if (resultadoPendiente.current) return


        // MODO INDEPENDIENTE

        if (!cerrarAlDetectar) {
            ultimoResultado.current = resultado
            onDetectar?.(resultado)
            return
        }

        // ESPERAR A QUE EL ESCÁNER ESTÉ ACTIVO
        if (scanner.estado !== 'activo') return

        // GUARDAR RESULTADO

        ultimoResultado.current = resultado
        resultadoPendiente.current = resultado

        // CERRAR ESCÁNER
        void scanner.cerrarEscaner()
    }, [
        scanner.resultado,
        scanner.estado,
        scanner.cerrarEscaner,
        onDetectar,
        cerrarAlDetectar
    ])

    // ENTREGAR RESULTADO DESPUÉS DEL CIERRE

    useEffect(() => {
        if (scanner.estado !== 'inactivo') return
        const resultado = resultadoPendiente.current
        if (!resultado) return
        resultadoPendiente.current = null
        onDetectar?.(resultado)
    }, [
        scanner.estado,
        onDetectar
    ])


    // COPIAR RESULTADO

    const copiarResultado = async () => {
        if (!scanner.resultado) return

        try {
            await copiarTexto(
                scanner.resultado.valor
            )
        } catch (e) {
            console.error(
                'Error al copiar:',
                e
            )
        }
    }

    // INTERFAZ DEL ESCÁNER

    return (
        <section
            className={
                simulacion
                    ? 'barcode-scanner barcode-scanner--mock'
                    : 'barcode-scanner'
            }
        >

            {/* VISOR */}

            <Scanner
                estado={scanner.estado}
                visorRef={scanner.visorRef}
            />


            {/* ABRIR Y CERRAR ESCÁNER */}

            <ScannerActions
                estado={scanner.estado}
                onAbrir={scanner.abrirEscaner}
                onCerrar={scanner.cerrarEscaner}
            />


            {/* PERMISOS DENEGADOS */}

            {scanner.permisoDenegado && (
                <Notice>
                    <p>
                        La aplicación necesita permiso
                        para acceder a la cámara.
                    </p>

                    <button
                        type="button"
                        className="btn"
                        onClick={scanner.abrirAjustes}
                    >
                        Abrir ajustes
                    </button>
                </Notice>

            )}

            {/* ERRORES */}

            {scanner.error && (
                <Notice variant="error">
                    {scanner.error}
                </Notice>
            )}

            {/* CONTROLES DEL ESCÁNER */}

            {scanner.escaneando && (

                <section className="scanner-controls">
                    <ZoomControl
                        rango={scanner.rango}
                        zoom={scanner.zoom}
                        porcentajeZoom={scanner.porcentajeZoom}
                        onChange={scanner.cambiarZoom}
                    />

                    {scanner.tieneLinterna && (
                        <TorchButton
                            activa={scanner.linterna}
                            onToggle={scanner.alternarLinterna}
                        />
                    )}
                </section>

            )}

            {/* RESULTADO */}

            {mostrarResultado && (
                <ScanResult
                    resultado={scanner.resultado}
                    onCopy={copiarResultado}
                />
            )}

            {/* CONTROLES EXCLUSIVOS DE DESARROLLO */}

            {simulacion && 'simularDeteccion' in scanner && (
                <section className="scanner-mock-controls">
                    <Notice>
                        <p>
                            Modo simulación.
                            La cámara real está desactivada.
                        </p>
                    </Notice>

                    <button
                        type="button"
                        className="btn"
                        disabled={!scanner.escaneando}
                        onClick={scanner.simularDeteccion}
                    >
                        Simular detección
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={scanner.simularError}
                    >
                        Simular error
                    </button>

                    <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={scanner.simularPermisoDenegado}
                    >
                        Simular permiso denegado
                    </button>
                </section>
            )}
        </section>
    )
}

// ESCÁNER NATIVO

function BarcodeScannerNative(props: BarcodeScannerProps) {
    const scanner = useBarcodeScanner()
    return (
        <BarcodeScannerView
            {...props}
            scanner={scanner}
        />
    )
}


// ESCÁNER SIMULADO

function BarcodeScannerMock(props: BarcodeScannerProps) {
    const scanner = useBarcodeScannerMock()
    return (
        <BarcodeScannerView
            {...props}
            scanner={scanner}
            simulacion={true}
        />
    )
}

// COMPONENTE PRINCIPAL

function BarcodeScanner(props: BarcodeScannerProps) {
    // MODO NATIVO
    if (isNativePlatform) {
        return <BarcodeScannerNative {...props} />
    }

    // MODO SIMULACIÓN

    if (modoSimulacion) {
        return <BarcodeScannerMock {...props} />
    }

    // NAVEGADOR SIN SIMULACIÓN

    return (
        <section className="barcode-scanner">
            <Notice>
                <p>
                    Este escáner solo funciona dentro
                    de la aplicación nativa.
                </p>
            </Notice>
        </section>
    )
}


export default BarcodeScanner