import ProductRow from "./ProductRow";

const ProductTable = ({ products = [], categoryMap = {}, onEdit, onDelete }) => {
    return (
        <div className="table-wrapper">
            <table data-testid="product-table" className="product-table">
                <thead>
                <tr>
                    <th>Tên</th>
                    <th>SKU</th>
                    <th>Danh Mục</th>
                    <th>Giá</th>
                    <th>Tồn kho</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                </tr>
                </thead>
                <tbody>
                {products.map((product) => (
                    <ProductRow
                        key={product.id}
                        product={product}
                        categoryMap={categoryMap}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                ))}
                </tbody>
            </table>
        </div>

    )
}

export default ProductTable