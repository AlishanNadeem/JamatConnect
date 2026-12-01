import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react"
import GlobalModal from "../../components/GlobalModal"

const ModalContext = createContext()

export const ModalProvider = ({ children }) => {

    const [modal, setModal] = useState({ visible: false, type: "info", title: "", message: "", button_text: "Ok" })

    const resolve_ref = useRef(null)
    const ok_callback_ref = useRef(null)

    const showInfoModal = useCallback(({ title, message, button_text, onConfirm }) => {
        ok_callback_ref.current = onConfirm ?? null
        setModal({ visible: true, type: "info", title, message, button_text })
    }, [])

    const showConfirmModal = useCallback(({ title, message }) => {
        return new Promise((resolve) => {
            resolve_ref.current = resolve
            setModal({ visible: true, type: "confirm", title, message })
        })
    }, [])

    const handleOk = useCallback(() => {
        setModal((prev) => ({ ...prev, visible: false }))
        ok_callback_ref.current?.()
        ok_callback_ref.current = null
    }, [])

    const handleYes = useCallback(() => {
        setModal((prev) => ({ ...prev, visible: false }))
        resolve_ref.current?.(true)
    }, [])

    const handleNo = useCallback(() => {
        setModal((prev) => ({ ...prev, visible: false }))
        resolve_ref.current?.(false)
    }, [])

    const value = useMemo(
        () => ({ showInfoModal, showConfirmModal }),
        [showInfoModal, showConfirmModal],
    )

    return (
        <ModalContext.Provider value={value}>
            {children}
            <GlobalModal
                visible={modal.visible}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                button_text={modal.button_text}
                onOk={handleOk}
                onYes={handleYes}
                onNo={handleNo}
            />
        </ModalContext.Provider>
    )
}

export const useModal = () => useContext(ModalContext)
