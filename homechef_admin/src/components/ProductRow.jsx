const formatPrice = (price) => `${new Intl.NumberFormat('vi-VN').format(price)} ₫`;


const ProductRow = ({ product, categoryMap = {}, onEdit, onDelete }) => {
    const isActive = product.status === 'active';
    const categoryLabel = categoryMap[product.category] || product.category;

    return (
        <tr data-testid="product-row">
            <td data-label="Tên">{product.name}</td>
            <td data-label="SKU">{product.sku}</td>
            <td data-label="Danh mục">{categoryLabel}</td>
            <td data-label="Giá">{formatPrice(product.price)}</td>
            <td data-label="Tồn kho">
                {product.stock === 0 ? (
                    <span className="stock--out">Cháy Hàng</span>
                ) : (
                    product.stock
                )}
            </td>
            <td data-label="Trạng thái">
        <span
            data-testid="product-status"
            className={`badge ${isActive ? 'badge--active' : 'badge--inactive'}`}
        >
          {isActive ? 'Đang bày bán' : 'Tạm Ngừng bán'}
        </span>
            </td>
            <td data-label="Thao tác" className="actions">
                <div className="actions__group">
                    <button
                        type="button"
                        data-testid="edit-button"
                        className="btn btn--edit"
                        onClick={() => onEdit && onEdit(product.id)}
                    >
                        Sửa
                    </button>
                    <button
                        type="button"
                        data-testid="delete-button"
                        className="btn btn--delete"
                        onClick={() => onDelete && onDelete(product)}
                    >
                        Xoá
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default ProductRow;
