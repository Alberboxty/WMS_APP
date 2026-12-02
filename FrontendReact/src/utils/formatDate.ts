export const formatDate = (fecha: string): string => {
    const date = new Date(fecha)

    const hora = String(date.getHours()).padStart(2, '0')
    const minutos = String(date.getMinutes()).padStart(2, '0')
    const dia = String(date.getDate()).padStart(2, '0')
    const mes = String(date.getMonth() + 1).padStart(2, '0')
    const anio = date.getFullYear()

    return `${hora}:${minutos}, ${dia}/${mes}/${anio}`
}