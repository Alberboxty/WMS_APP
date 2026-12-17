import '@/assets/scss/Ubicaciones/ubicaciones.scss'

import { useUbicaciones } from '@/hooks/useUbicaciones'

import UbicacionesTable from '@/components/Ubicaciones/UbicacionesTable'
import UbicacionesForm from '@/components/Ubicaciones/UbicacionesForm'

function Ubicaciones () {
    const {
        ubicaciones,
        loading,
        error,
        cargarUbicaciones,
        editarUbicacion,

        formulario,
        modoFormulario,
        guardando,
        errorFormulario,
        guardarUbicacion,
        resetFormulario,
        cambiarCampo,
        
        cambiosPendientes,
        actualizandoEstados,
        errorEstados,
        hayCambios,

        cambiarEstado,
        actualizarEstados,
        cancelarCambios,
    } = useUbicaciones()
    return (
        <main>
            <h1>Ubicaciones</h1>

            <button
                type="button"
                onClick={cargarUbicaciones}
                disabled={loading}
            >
                Actualizar
            </button>

            <UbicacionesForm
                formulario={formulario}
                errorFormulario={errorFormulario}
                guardando={guardando}
                modoFormulario={modoFormulario}
                cambiarCampo={cambiarCampo}
                guardarUbicacion={guardarUbicacion} 
                resetFormulario={resetFormulario}

            />

            {loading && <p>Cargando ubicaciones...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && (
                <UbicacionesTable 
                    ubicaciones={ubicaciones} 
                    editarUbicacion={editarUbicacion}
                    cambiosPendientes={cambiosPendientes}
                    actualizandoEstados={actualizandoEstados}
                    errorEstados={errorEstados}
                    hayCambios={hayCambios}
                    cambiarEstado={cambiarEstado}
                    actualizarEstados={actualizarEstados}
                    cancelarCambios={cancelarCambios}
                />
            )}
        </main>
    )

}

export default Ubicaciones