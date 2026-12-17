import '../assets/scss/sidebar.scss';
import { Link } from 'react-router-dom'

import { useEffect , useRef, useState } from 'react'

import { useAuth } from '@/hooks/useAuth'

import { useInventario } from '@/hooks/useInventory';

import type { ModoImport } from '@/types/inventory.types'

function Sidebar () {
    const { user, logout, obtenerPerfil  } = useAuth()
    
   

    const inputExcel = useRef<HTMLInputElement>(null)

    const [modoImportacion, setModoImportacion] =
        useState<ModoImport>('sumar')

    const [resultadoImportacion, setResultadoImportacion] =
        useState<string | null>(null)

    const {
        // ...lo que ya sacas...
        inventario,
        errorExcel,
        exportarExcel,
        importarExcel,
        importando,
        progresoImportacion
    } = useInventario()

     useEffect(() => { obtenerPerfil() }, [])

    const seleccionarExcel = () => {
        inputExcel.current?.click()
    }

    const manejarImportacion = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const archivo = e.target.files?.[0]

        if (!archivo) return

        setResultadoImportacion(null)

        const resultado = await importarExcel(
            archivo,
            modoImportacion
        )

        if (resultado) {
            setResultadoImportacion(
                `Importación completada: ${resultado.creados} creados, ${resultado.actualizados} actualizados y ${resultado.errores.length} errores.`
            )
        }

        // Permite seleccionar nuevamente el mismo archivo
        e.target.value = ''
    }


    return (
        <aside>
            <nav>
                <ul className="nav-user">
                    <Link to="/ubicaciones">
                        <li>
                            <i className="pi pi-check-square"></i>
                            <p>Ubicaciones</p>
                        </li>
                    </Link>
                    <Link to="/inventario">
                        <li>
                            <i className="pi pi-check-square"></i>
                            <p>Inventario</p>
                        </li>
                    </Link>
                    <div className='excelFunctions'>

                        <div className='excelButtons'>
                            <button type='button' onClick={() => exportarExcel(inventario)}>
                                <i className='pi pi-file-excel'></i> <p>Exportar</p>
                            </button>
                            {/* Botón importar */}
                            <button
                                type="button"
                                onClick={seleccionarExcel}
                                disabled={importando}
                            >
                                <i className="pi pi-file-import"></i>
                                <p>{importando ? 'Importando...' : 'Importar Excel'}</p>
                            </button>

                        </div>
                        
                        <div className='functions'>
                            {/* Modo de importación */}
                            <select
                                value={modoImportacion}
                                onChange={e =>
                                    setModoImportacion(e.target.value as ModoImport)
                                }
                                disabled={importando}
                            >
                                <option value="sumar">Sumar cantidades</option>
                                <option value="reemplazar">Reemplazar cantidades</option>
                            </select>

                            {/* Input oculto */}
                            <input
                                ref={inputExcel}
                                type="file"
                                accept=".xlsx,.xls"
                                hidden
                                onChange={manejarImportacion}
                            />

                            
                        </div>

                        <div className='mensajes'>
                            {importando && ( 
                                <div className="import-progress">
                                    <p>Importando inventario...</p>
                                    <div className='progress-bar'>
                                        <progress
                                            value={progresoImportacion}
                                            max={100}
                                        />

                                        <span>{progresoImportacion}%</span>
                                    </div>
                                </div>
                            )}
                            {errorExcel && <p role='alert'>{errorExcel}</p>}
                            {resultadoImportacion && (
                                <p role="status">{resultadoImportacion}</p>
                            )}
                        </div>
                        
                        
                    </div>
                    

                    

                    
                    
                </ul>

                <ul className="nav-admin">
                    <Link to="/admin"><li><i className="pi pi-th-large"></i><p>Panel Control</p></li></Link>  
                </ul>
            </nav>
        
            <div className="sidebar-user">
                <img src="" alt="avatar" />
                
                <Link to="/perfil">
                    <div className="sidebar-user-info">
                        <h2>{user?.username || 'Cargando...'}</h2>
                        <p>{user?.email || 'Cargando...'}</p>
                    </div>
                </Link>
                
        
                {user && <button 
                    className="sidebar-logout"
                    onClick={() => void logout()}
                    aria-label="Cerrar sesión"
                    title="Cerrar sesión"
                >
                    <i className="pi pi-sign-out"></i>
                </button>}
            </div>
        
        </aside>
    )
    
}

export default Sidebar