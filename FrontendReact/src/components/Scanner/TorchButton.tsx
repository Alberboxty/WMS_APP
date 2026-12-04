interface Props {

    activa: boolean
    onToggle: () => void
}


function TorchButton({

    activa,
    onToggle

}: Props) {

    return (

        <button

            type="button"

            className={
                activa
                    ? 'torch torch--active'
                    : 'torch'
            }

            aria-pressed={activa}

            onClick={onToggle}

        >

            {activa
                ? 'Apagar linterna'
                : 'Encender linterna'
            }

        </button>

    )
}


export default TorchButton