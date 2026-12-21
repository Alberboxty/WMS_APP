import '@/assets/scss/Inventory/inventoryFilters.scss'

import { useState } from 'react'

import BarcodeScanner from '@/components/Scanner/BarcodeScanner'

import type { Resultado } from '@/types/scanner.types'

interface InventoryFiltersProps {
    busqueda: string
    onChange: (valor: string) => void
    soloRepetidos: boolean
    alternarRepetidos: () => void
    totalRepetidos: number
}

const InventoryFilters = ({ 
    busqueda, 
    onChange, 
    soloRepetidos,
    alternarRepetidos,
    totalRepetidos
}: InventoryFiltersProps) => {
    const [escanerAbierto, setEscanerAbierto] = useState(false)

    const alternarEscaner = () => {
        setEscanerAbierto(anterior => !anterior)
    }

    const recibirResultado = (resultado: Resultado) => {
        onChange(resultado.valor)
        setEscanerAbierto(false)
    }

    return (
        <section className='inventoryFilters'>
            <div className='searchBarActions'>
                <button
                    type='button'
                    className={`scanButton ${escanerAbierto ? 'active' : ''}`}
                    onClick={alternarEscaner}
                    aria-label={escanerAbierto ? 'Cerrar escáner' : 'Abrir escáner'}
                    aria-expanded={escanerAbierto}
                >
                    <i className='pi pi-barcode'></i>
                </button>
                
                <div className='searchBar'>
                    <input
                        type='search'
                        value={busqueda}
                        onChange={e => onChange(e.target.value)}
                        placeholder='Código, ubicación, sección, formato, cantidad o estado'
                    />
                    <i className='pi pi-search'></i>
                </div>
                
            </div>
            <button
                type='button'
                className={`repeatedButton ${soloRepetidos ? 'active' : ''}`}
                onClick={alternarRepetidos}
                aria-pressed={soloRepetidos}
                title='Artículos en diferentes ubicaciones'
            >
                <i className='pi pi-clone'></i>

                <span>Repetidos ({totalRepetidos})</span>
            </button>
        

            {escanerAbierto && (

                <div className='filterScanner'>
                    <BarcodeScanner
                        onDetectar={recibirResultado}
                        mostrarResultado={false}
                        cerrarAlDetectar={true}
                    />
                </div>

            )}

        </section>
    )
}

export default InventoryFilters