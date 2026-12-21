import { useState, useEffect} from 'react'

import type { 
    Stock, 
    CreateArticuloDTO, 
    FormularioArticulo, 
    ModoFormulario, 
    ModoImport,
    ResultadoImportacion
} from '@/types/inventory.types'

import { 
    obtenerInventario,
    agregarArticulo,
    actualizarArticulo,
    eliminarArticulo

} from '@/services/inventory.service'

import { generarExcel } from '@/services/excel.service'
import { guardarArchivo } from '@/services/file.service'
import { leerExcel } from '@/services/excel.service'

import {
    importarArticulos as importarArticulosAPI
} from '@/services/inventory.service'

const FORMULARIO_INICIAL: FormularioArticulo = {
    ubicacion: '',
    section: '',
    codigo: '',
    cantidad: '',
    formato: '',
    estado_etiqueta: false,
}


export const useInventario = () => {
    const [inventario, setInventario] = useState<Stock[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)
    const [progresoImportacion, setProgresoImportacion] = useState(0)
    const cargarInventario = async () => {
        try {
            setLoading(true)
            setError(null)

            const data = await obtenerInventario()

            setInventario(data)

        } catch (error) {
            console.error(error)
            setError('No se pudo obtener el inventario')

        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        cargarInventario()
    }, [])


    // ===== FORMULARIO (nuevo) =====
    const [form, setForm] = useState<FormularioArticulo>(FORMULARIO_INICIAL)
    const [idSeleccionado, setIdSeleccionado] = useState<number | null>(null)
    const [formAbierto, setFormAbierto] = useState<boolean>(false)
    const [guardando, setGuardando] = useState<boolean>(false)
    const [errorForm, setErrorForm] = useState<string | null>(null)

    // El "modoFormularioNews", pero calculado
    
    const modo: ModoFormulario = idSeleccionado === null ? 'Crear' : 'Editar'

    // El v-model de vue
    const handleChange = <K extends keyof FormularioArticulo>(
        campo: K,
        valor: FormularioArticulo[K]
    ) => {
        setForm(prev => ({ ...prev, [campo]: valor }))
    }

    const resetFormulario = () => {
        setForm(FORMULARIO_INICIAL)
        setIdSeleccionado(null)
        setErrorForm(null)
    }

    const abrirCrear = () => {
        resetFormulario()
        setFormAbierto(true)
    }

    // tu editarFNoticia
    const abrirEditar = (articulo: Stock) => {
        setForm({
            ubicacion: articulo.ubicacion,
            section: articulo.section ?? '',
            codigo: articulo.codigo,
            cantidad: String(articulo.cantidad),
            formato: articulo.formato ?? '',
            estado_etiqueta: articulo.estado_etiqueta
        })
        setIdSeleccionado(articulo.id)
        setErrorForm(null)
        setFormAbierto(true)
    }

    //Modo de abrir y cerrar formulario

    const cerrarFormulario = () => {
        resetFormulario()
        setFormAbierto(false)
    }

    const enviarFormulario = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const ubicacion = form.ubicacion.trim()
        const codigo = form.codigo.trim()

        if (!ubicacion || !codigo) {
            setErrorForm('Código y ubicación son obligatorios')
            return
        }

        const articulo: CreateArticuloDTO = {
            ubicacion,
            codigo,
            section: form.section.trim() || null,
            formato: form.formato.trim() || null,
            estado_etiqueta: form.estado_etiqueta,
            ...(form.cantidad !== '' && { cantidad: Number(form.cantidad) })

        }

        try {
            setGuardando(true)
            setErrorForm(null)

            if (idSeleccionado === null) {
                await agregarArticulo(articulo)                       // Crear
            } else {
                await actualizarArticulo(idSeleccionado, articulo)    // Editar
            }

            cerrarFormulario()
            await cargarInventario()

        } catch (err) {
            console.error(err)
            setErrorForm(err instanceof Error ? err.message : 'No se pudo guardar el artículo')

        } finally {
            setGuardando(false)
        }
    }

    const borrarArticulo = async (articulo: Stock) => {
        if (!window.confirm(`¿Eliminar el artículo ${articulo.codigo}?`)) return

        try {
            await eliminarArticulo(articulo.id)
            await cargarInventario()
        } catch (err) {
            console.error(err)
            setError(err instanceof Error ? err.message : 'No se pudo eliminar el artículo')
        }
    }

    // ===== EXCEL =====
    const [errorExcel, setErrorExcel] = useState<string | null>(null)
    const [importando, setImportando] = useState(false)


    const exportarExcel = async (articulos: Stock[]) => {
        try {
            setErrorExcel(null)
            const fecha = new Date().toISOString().slice(0, 10)
            await guardarArchivo(`inventario-${fecha}.xlsx`, generarExcel(articulos))
        } catch (err) {
            console.error(err)
            setErrorExcel('No se pudo exportar el Excel')
        }
    }

    const importarExcel = async (
        archivo: File,
        modo: ModoImport
    ): Promise<ResultadoImportacion | null> => {

        try {
            setImportando(true)
            setErrorExcel(null)
            setProgresoImportacion(0)

            const articulos = await leerExcel(archivo)

            const resultado = await importarArticulosAPI(
                articulos,
                modo,
                (procesados, total) => {
                    setProgresoImportacion(
                        Math.round((procesados / total) * 100)
                    )
                }
            )

            await cargarInventario()

            return resultado

        } catch (err) {
            console.error(err)

            setErrorExcel(
                err instanceof Error
                    ? err.message
                    : 'No se pudo importar el Excel'
            )

            return null

        } finally {
            setImportando(false)
        }
    }

   

    return {
        inventario,
        loading,
        error,
        cargarInventario,
        form,
        modo,
        formAbierto,
        guardando,
        errorForm,
        handleChange,
        abrirCrear,
        abrirEditar,
        cerrarFormulario,
        enviarFormulario,
        borrarArticulo,
        exportarExcel,
        errorExcel,
        importarExcel,
        importando,
        progresoImportacion
    }
}