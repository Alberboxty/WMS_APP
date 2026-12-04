import '@/assets/scss/Inventory/InventoryForm.scss'

import { useState, useId } from 'react'

import type { InventoryFormProps } from '@/types/inventory.types'
import type { Resultado } from '@/types/scanner.types'

import BarcodeScanner from '@/components/Scanner/BarcodeScanner'

type CampoEscaner = 'codigo' | 'ubicacion'

function InventoryForm (
    {
        form,
        modo,
        guardando,
        errorForm,
        handleChange,
        enviarFormulario,
        cerrarFormulario
    }: InventoryFormProps) {

    // IDENTIFICADORES DE LOS INPUTS

    const codigoId = useId()
    const ubicacionId = useId()


    // ESTADO DEL ESCÁNER

    const [campoActivo, setCampoActivo] =
        useState<CampoEscaner | null>(null)


    // ABRIR ESCÁNER

    const abrirEscaner = (campo: CampoEscaner) => {

        setCampoActivo(campo)

    }


    // CERRAR ESCÁNER

    const cerrarEscaner = () => {

        setCampoActivo(null)

    }


    // RECIBIR RESULTADO

    const recibirResultado = (resultado: Resultado) => {

        if (!campoActivo) return

        handleChange(campoActivo, resultado.valor)

        cerrarEscaner()

    }

    
    return (
        <section className='inventoryFormSection'>
            <div className='inventoryForm'>
                <form 
                    className='inventoryForm' 
                    onSubmit={e => {
                        if (campoActivo) {
                            e.preventDefault()
                            return
                        }

                        enviarFormulario(e)
                    }}
                >
                    {/* CERRAR FORMULARIO */}
                    <div className='closeIcon'>
                        <i className='pi pi-times' onClick={cerrarFormulario}></i>
                    </div>
                    

                    <h2>{modo === 'Crear' ? 'Añadir artículo' : `Editar: ${form.codigo}`}</h2>


                    {/* CÓDIGO */}
                    <label htmlFor={codigoId}>
                        Código: *
                        <input
                            id={codigoId}
                            value={form.codigo}
                            onChange={e => handleChange('codigo', e.target.value)}
                            required
                        />

                        <button
                            type='button'
                            className='scanButton'
                            aria-label='Escanear código'
                            disabled={
                                campoActivo !== null ||
                                guardando
                            }

                            onClick={() =>
                                abrirEscaner('codigo')
                            }
                        >
                            <i className='pi pi-barcode' />
                        </button>
                    </label>

                    {/* UBICACIÓN */}
                    <label htmlFor={ubicacionId}>
                        Ubicación: *
                        <input
                            id={ubicacionId}
                            value={form.ubicacion}
                            onChange={e => handleChange('ubicacion', e.target.value)}
                            required
                        />
                        <button
                            type='button'
                            className='scanButton'
                            aria-label='Escanear ubicación'
                            disabled={
                                campoActivo !== null ||
                                guardando
                            }

                            onClick={() =>
                                abrirEscaner('ubicacion')
                            }
                        >
                            <i className='pi pi-barcode' />
                        </button>
                    </label>

                    {/* ESCÁNER COMPARTIDO */}

                    {campoActivo && (

                        <div className='inventoryScanner'>

                            <p className='scannerTitle'>

                                Escaneando: {

                                    campoActivo === 'codigo'
                                        ? 'Código'
                                        : 'Ubicación'

                                }

                            </p>


                            <BarcodeScanner

                                onDetectar={recibirResultado}

                                mostrarResultado={false}

                                cerrarAlDetectar={true}

                            />


                            <button

                                type='button'

                                className='cancelScanButton'

                                onClick={cerrarEscaner}

                            >

                                Cancelar escaneo

                            </button>

                        </div>

                    )}

                    {/* SECCIÓN */}
                    <label>
                        Sección:
                        <input
                            value={form.section}
                            onChange={e => handleChange('section', e.target.value)}
                        />
                    </label>

                    {/* CANTIDAD */}
                    <label>
                        Cantidad:
                        <input
                            type='number'
                            min={0}
                            step={1}
                            value={form.cantidad}
                            onChange={e => handleChange('cantidad', e.target.value)}
                        />
                    </label>

                    {/* FORMATO */}
                    <label>
                        Formato:
                        <input
                            value={form.formato}
                            onChange={e => handleChange('formato', e.target.value)}
                        />
                    </label>

                    {/* ESTADO DE LA ETIQUETA */}
                    <label>
                        Estado de la etiqueta:
                        <div className='estadoEtiqueta'>
                            <input
                                type='checkbox'
                                checked={form.estado_etiqueta}
                                onChange={e => handleChange('estado_etiqueta', e.target.checked)}
                            />
                            <p>{form.estado_etiqueta ? 'Buen estado' : 'Mal estado'}</p>
                        </div>
                        
                    </label>

                    {/* ERRORES */}                    

                    {errorForm && <p role='alert'>{errorForm}</p>}

                    <button type='submit' disabled={guardando}>
                        {guardando ? 'Guardando...' : modo === 'Crear' ? 'Crear' : 'Actualizar'}
                    </button>
                    <button type='button' onClick={cerrarFormulario}>Cancelar</button>
                </form>
            </div>
        </section>
            
    )
}

export default InventoryForm