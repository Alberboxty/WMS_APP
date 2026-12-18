import { useState, useEffect } from 'react'

import type { 
    Ubicacion,
    FormularioUbicacion,
    ModoFormulario,
    CambiosUbicacion
} from '@/types/ubicaciones.types'

import {
    obtenerUbicaciones,
    agregarUbicacion,
    actualizarUbicacion,
    cambiarEstadoLlena,
    cambiarEstadoActiva
} from '@/services/ubicaciones.service'

const FORMULARIO_INICIAL: FormularioUbicacion = {
    codigo: '',
    section: '',
    descripcion: '',
    llena: false,
    activa: true
}

export const useUbicaciones = () => {
    const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)

    // Formulario
    const [formulario, setFormulario] = useState<FormularioUbicacion>(
        FORMULARIO_INICIAL
    )

    const [formAbiertoUbicaciones, setFormAbierto] = useState<boolean>(false)

    const [modoFormulario, setModoFormulario] = useState<ModoFormulario>('crear')
    const [idSeleccionado, setIdSeleccionado] = useState<number | null>(null)

    const [guardando, setGuardando] = useState<boolean>(false)
    const [errorFormulario, setErrorFormulario] = useState<string | null>(null)

    const [cambiosPendientes, setCambiosPendientes] = useState<
        Record<number, CambiosUbicacion>
    >({})

    const [actualizandoEstados, setActualizandoEstados] = useState(false)

    const [errorEstados, setErrorEstados] = useState<string | null>(null)


    const cargarUbicaciones = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await obtenerUbicaciones()

            setUbicaciones(data)

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Error al obtener las ubicaciones'
            )
        } finally {
            setLoading(false)
        }
    }

    // Cambiar campos del formulario
    const cambiarCampo = <K extends keyof FormularioUbicacion>(
        campo: K,
        valor: FormularioUbicacion[K]
    ) => {
        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }))
    }

    // Restablecer formulario
    const resetFormulario = () => {
        setFormulario({ ...FORMULARIO_INICIAL })
        setModoFormulario('crear')
        setIdSeleccionado(null)
        setErrorFormulario(null)
    }

    const abrirCrearUbicacion = () => {
        resetFormulario()
        setFormAbierto(true)
    }

    const editarUbicacion = (ubicacion: Ubicacion) => {
        if (guardando) return

        setModoFormulario('editar')
        setIdSeleccionado(ubicacion.id)
        setErrorFormulario(null)

        setFormulario({
            codigo: ubicacion.codigo,
            section: ubicacion.section ?? '',
            descripcion: ubicacion.descripcion ?? '',
            llena: ubicacion.llena,
            activa: ubicacion.activa
        })
    }

    const cerrarFormularioUbicaciones = () => {
        resetFormulario()
        setFormAbierto(false)
    }

    // Crear o actualizar ubicación
    const guardarUbicacion = async () => {
        if (guardando || loading) return

        setGuardando(true)
        setErrorFormulario(null)

        try {
            if (modoFormulario === 'crear') {

                const nuevaUbicacion = await agregarUbicacion(formulario)

                setUbicaciones(anterior => [
                    ...anterior,
                    nuevaUbicacion
                ])

            } else {

                if (idSeleccionado === null) {
                    throw new Error('No hay ninguna ubicación seleccionada')
                }

                const ubicacionActualizada = await actualizarUbicacion(
                    idSeleccionado,
                    formulario
                )

                setUbicaciones(anterior =>
                    anterior.map(ubicacion =>
                        ubicacion.id === idSeleccionado
                            ? ubicacionActualizada
                            : ubicacion
                    )
                )
            }

            resetFormulario()

        } catch (error) {
            setErrorFormulario(
                error instanceof Error
                    ? error.message
                    : 'Error al guardar la ubicación'
            )
        } finally {
            setGuardando(false)
        }
    }

    const cambiarEstado = (
        id: number,
        campo: 'llena' | 'activa',
        valor: boolean
    ) => {

        const ubicacion = ubicaciones.find(u => u.id === id)

        if (!ubicacion || actualizandoEstados) return

        setCambiosPendientes(anterior => {

            const cambios = { ...anterior }
            const cambiosUbicacion = { ...cambios[id] }

            if (ubicacion[campo] === valor) {
                delete cambiosUbicacion[campo]
            } else {
                cambiosUbicacion[campo] = valor
            }

            if (Object.keys(cambiosUbicacion).length === 0) {
                delete cambios[id]
            } else {
                cambios[id] = cambiosUbicacion
            }

            return cambios
        })
    }

    const actualizarEstados = async () => {
        if (actualizandoEstados || guardando || loading) return

        setActualizandoEstados(true)
        setErrorEstados(null)
        try {
            for (const [id, cambios] of Object.entries(cambiosPendientes)) {
                const ubicacionId = Number(id)
                for (const campo of ['llena', 'activa'] as const) {
                    const valor = cambios[campo]
                    if (valor === undefined) continue
                    const actualizada = campo === 'llena'
                        ? await cambiarEstadoLlena(ubicacionId, valor)
                        : await cambiarEstadoActiva(ubicacionId, valor)

                    setUbicaciones(anterior =>
                        anterior.map(ubicacion =>
                            ubicacion.id === ubicacionId
                                ? actualizada
                                : ubicacion
                        )
                    )

                    setCambiosPendientes(anterior => {
                        const pendientes = { ...anterior }
                        const cambiosUbicacion = {
                            ...pendientes[ubicacionId]
                        }

                        delete cambiosUbicacion[campo]

                        if (Object.keys(cambiosUbicacion).length === 0) {
                            delete pendientes[ubicacionId]
                        } else {
                            pendientes[ubicacionId] = cambiosUbicacion
                        }

                        return pendientes
                    })
                }
            }

        } catch (error) {
            setErrorEstados(
                error instanceof Error
                    ? error.message
                    : 'Error al actualizar los estados'
            )
        } finally {
            setActualizandoEstados(false)
        }
    }

    const cancelarCambios = () => {
        if (actualizandoEstados) return

        setCambiosPendientes({})
        setErrorEstados(null)
    }

    useEffect(() => {
        void cargarUbicaciones()
    }, [])

    const hayCambios = Object.keys(cambiosPendientes).length > 0

    return {
        ubicaciones,
        loading,
        error,
        cargarUbicaciones,

        formulario,
        modoFormulario,
        idSeleccionado,
        guardando,
        errorFormulario,

        formAbiertoUbicaciones,
        abrirCrearUbicacion,
        cerrarFormularioUbicaciones,

        cambiarCampo,
        resetFormulario,
        editarUbicacion,
        guardarUbicacion,
        
        cambiosPendientes,
        actualizandoEstados,
        errorEstados,
        hayCambios,

        cambiarEstado,
        actualizarEstados,
        cancelarCambios
    }
}