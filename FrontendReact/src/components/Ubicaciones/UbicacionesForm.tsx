import '@/assets/scss/Ubicaciones/ubicacionesForm.scss'

import type { SubmitEvent } from 'react'

import type {
    FormularioUbicacion,
    ModoFormulario
} from '@/types/ubicaciones.types'


interface Props {
    formulario: FormularioUbicacion
    modoFormulario: ModoFormulario
    guardando: boolean
    errorFormulario: string | null

    cambiarCampo: <K extends keyof FormularioUbicacion>(
        campo: K,
        valor: FormularioUbicacion[K]
    ) => void

    guardarUbicacion: () => Promise<void>
    resetFormulario: () => void
    cerrarFormularioUbicaciones: () => void
}


export default function UbicacionesForm({
    formulario,
    modoFormulario,
    guardando,
    errorFormulario,
    cambiarCampo,
    guardarUbicacion,
    resetFormulario,
    cerrarFormularioUbicaciones
    
}: Props) {

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        void guardarUbicacion()
    }

    return (
        <section className='formulario'>
            <form onSubmit={handleSubmit}>

                <div className='closeIcon'>
                    <i className='pi pi-times' onClick={cerrarFormularioUbicaciones}></i>
                </div>

                <div className='title'>
                    <h2>
                        {modoFormulario === 'crear'
                            ? 'Crear ubicación'
                            : 'Editar ubicación'}
                    </h2>

                </div>
                <div className='field'>
                    <label htmlFor="codigo">Código</label>

                    <input
                        id="codigo"
                        type="text"
                        value={formulario.codigo}
                        onChange={e =>
                            cambiarCampo('codigo', e.target.value)
                        }
                        maxLength={20}
                        required
                    />
                </div>

                <div className='field'>
                    <label htmlFor="section">Sección</label>

                    <input
                        id="section"
                        type="text"
                        value={formulario.section}
                        onChange={e =>
                            cambiarCampo('section', e.target.value)
                        }
                        maxLength={10}
                    />
                </div>

                <div className='field'>
                    <label htmlFor="descripcion">Descripción</label>

                    <textarea
                        id="descripcion"
                        value={formulario.descripcion}
                        onChange={e =>
                            cambiarCampo('descripcion', e.target.value)
                        }
                        maxLength={255}
                    />
                </div>

                <div className='field'>
                    <label htmlFor="llena">Ubicación llena</label>

                    <input
                        id="llena"
                        type="checkbox"
                        checked={formulario.llena}
                        onChange={e =>
                            cambiarCampo('llena', e.target.checked)
                        }
                    />
                </div>

                <div className='field'>
                    <label htmlFor="activa">Ubicación activa</label>

                    <input
                        id="activa"
                        type="checkbox"
                        checked={formulario.activa}
                        onChange={e =>
                            cambiarCampo('activa', e.target.checked)
                        }
                    />
                </div>

                {errorFormulario && (
                    <p>{errorFormulario}</p>
                )}

                <div>
                    <button type="submit">
                        {guardando
                            ? 'Guardando...'
                            : modoFormulario === 'crear'
                                ? 'Crear ubicación'
                                : 'Guardar cambios'}
                    </button>

                    <button
                        type="button"
                        onClick={resetFormulario}
                    >
                        {modoFormulario === 'crear'
                            ? 'Limpiar'
                            : 'Cancelar edición'}
                    </button>
                </div>
            </form>

        </section>
    )
}