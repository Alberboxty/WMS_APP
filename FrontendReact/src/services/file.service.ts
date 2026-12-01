import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { Capacitor } from '@capacitor/core'

const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export const guardarArchivo = async (nombre: string, base64: string) => {

    // Android / APK
    if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.writeFile({
            path: nombre,
            data: base64,
            directory: Directory.Cache
        })

        await Share.share({
            title: nombre,
            url: uri
        })

        return
    }

    // Navegador
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0))

    const blob = new Blob([bytes], { type: MIME_XLSX })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = nombre
    a.click()

    URL.revokeObjectURL(url)
}