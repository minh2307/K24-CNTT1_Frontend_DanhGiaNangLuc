
const ConfirmDialog = ({ product, deleting, error, onConfirm, onCancel }) => {
    if (!product) return null;

    return (
        <div className="modal-backdrop">
            <div data-testid="confirm-dialog" role="dialog" aria-modal="true" className="confirm-dialog modal">
                <h2 className="confirm-dialog__title modal__title">Xác nhận xoá</h2>
                <p className="confirm-dialog__message modal__text">
                    Bạn có chắc muốn xoá sản phẩm <strong>{product.name}</strong> ({product.sku})?
                </p>
                {error && <p className="field-error">{error}</p>}
                <div className="confirm-dialog__actions modal__actions">
                    <button
                        type="button"
                        data-testid="confirm-no"
                        className="btn btn--edit"
                        onClick={onCancel}
                        disabled={deleting}
                    >
                        Huỷ
                    </button>
                    <button
                        type="button"
                        data-testid="confirm-yes"
                        className="btn btn--delete btn--danger-solid"
                        onClick={onConfirm}
                        disabled={deleting}
                    >
                        {deleting ? 'Đang xoá...' : 'Đồng ý'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
