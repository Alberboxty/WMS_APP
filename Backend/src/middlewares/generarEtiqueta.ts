import bwipjs from 'bwip-js'
import fs from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'

type CarpetaEtiqueta = 'etiquetas' | 'ubicaciones'

const DIR = path.join(process.cwd(), 'uploads')

// 2026-11-18T10:20:30.123Z -> 20261118102030123
const marcaFecha = () => new Date().toISOString().replace(/\D/g, '').slice(0, 17)

export async function generarEtiqueta(
  codigo: string,
  carpeta: CarpetaEtiqueta = 'etiquetas'
): Promise<string> {
  const directorio = path.join(DIR, carpeta)

  await fs.mkdir(DIR, { recursive: true })

  const png = await bwipjs.toBuffer({
    bcid: 'code39',
    text: codigo,
    scale: 3,
    height: 12,
    includetext: true,
    textxalign: 'center',
  })

  const codigoSeguro = codigo.replace(/[^A-Z0-9.-]/gi, '_')

  const nombre = `${codigoSeguro}_${marcaFecha()}_${randomUUID()}.png`
  await fs.writeFile(
    path.join(directorio, nombre),
    png
  )

  return `${carpeta}/${nombre}` // ruta relativa para la BD
}

export async function eliminarEtiqueta(
    ruta?: string | null
): Promise<void> {
    if (!ruta) return

    const partes = ruta.split('/')
    const carpeta = partes[0]
    const nombre = partes[1]

    if (
        partes.length !== 2 ||
        !nombre ||
        nombre !== path.basename(nombre) ||
        !nombre.endsWith('.png')
    ) return

    if (
        carpeta !== 'etiquetas' &&
        carpeta !== 'ubicaciones'
    ) return

    const archivo = path.join(DIR, carpeta, nombre)
    await fs.rm(archivo, { force: true })
}