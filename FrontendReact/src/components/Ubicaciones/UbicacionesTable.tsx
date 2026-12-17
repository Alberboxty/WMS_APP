import type { Ubicacion, CambiosUbicacion } from '@/types/ubicaciones.types'

interface Props {
    ubicaciones: Ubicacion[]
    cambiosPendientes: Record<number, CambiosUbicacion>
    actualizandoEstados: boolean
    errorEstados: string | null
    hayCambios: boolean

    editarUbicacion: (ubicacion: Ubicacion) => void

    cambiarEstado: (
        id: number,
        campo: 'llena' | 'activa',
        valor: boolean
    ) => void

    actualizarEstados: () => Promise<void>
    cancelarCambios: () => void
}

export default function UbicacionesTable({ 
    ubicaciones,
    cambiosPendientes,
    actualizandoEstados,
    errorEstados,
    hayCambios,
    editarUbicacion,
    cambiarEstado,
    actualizarEstados,
    cancelarCambios
}: Props) {
    return (
        <section>
            {errorEstados && <p>{errorEstados}</p>}
            {hayCambios && (
                <div>

                    <button
                        type="button"
                        disabled={actualizandoEstados}
                        onClick={() => void actualizarEstados()}
                    >
                        {actualizandoEstados
                            ? 'Actualizando...'
                            : 'Actualizar'}
                    </button>

                    <button
                        type="button"
                        disabled={actualizandoEstados}
                        onClick={cancelarCambios}
                    >
                        Cancelar cambios
                    </button>

                </div>
            )}
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Código</th>
                        <th>Sección</th>
                        <th>Descripción</th>
                        <th>Llena</th>
                        <th>Activa</th>
                    </tr>
                </thead>

                <tbody>
                    {ubicaciones.map(ubicacion => (
                        <tr key={ubicacion.id}>
                            <td>{ubicacion.id}</td>
                            <td>{ubicacion.codigo}</td>
                            <td>{ubicacion.section ?? '-'}</td>
                            <td>{ubicacion.descripcion ?? '-'}</td>

                            <td>
                                <input
                                    type="checkbox"
                                    aria-label={`Llena ${ubicacion.codigo}`}
                                    checked={
                                        cambiosPendientes[ubicacion.id]?.llena
                                        ?? ubicacion.llena
                                    }
                                    disabled={actualizandoEstados}
                                    onChange={e =>
                                        cambiarEstado(
                                            ubicacion.id,
                                            'llena',
                                            e.target.checked
                                        )
                                    }
                                />
                            </td>
                            
                            <td>
                                <input
                                    type="checkbox"
                                    aria-label={`Activa ${ubicacion.codigo}`}
                                    checked={
                                        cambiosPendientes[ubicacion.id]?.activa
                                        ?? ubicacion.activa
                                    }
                                    disabled={actualizandoEstados}
                                    onChange={e =>
                                        cambiarEstado(
                                            ubicacion.id,
                                            'activa',
                                            e.target.checked
                                        )
                                    }
                                />
                            </td>

                            <td>
                                <button
                                    type="button"
                                    disabled={actualizandoEstados || hayCambios}
                                    onClick={() =>
                                        editarUbicacion(ubicacion)
                                    }
                                >
                                    Editar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    )
}