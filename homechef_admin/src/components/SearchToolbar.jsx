/**
 * Thanh công cụ tìm kiếm và lọc sản phẩm.
 * Hiển thị: ô tìm kiếm, bộ lọc danh mục, bộ lọc trạng thái.
 *
 * Props:
 *   searchInput   - giá trị hiện tại của ô tìm kiếm (chưa debounce)
 *   onSearchChange - callback khi người dùng gõ
 *   category      - danh mục đang lọc
 *   onCategoryChange
 *   status        - trạng thái đang lọc
 *   onStatusChange
 *   categories    - danh sách [{ id, name }]
 */
const SearchToolbar = ({
    searchInput,
    onSearchChange,
    category,
    onCategoryChange,
    status,
    onStatusChange,
    categories = [],
}) => {
    return (
        <div className="flex flex-wrap gap-3 mb-4">
            {/* Ô tìm kiếm */}
            <input
                data-testid="search-input"
                type="search"
                placeholder="Tìm theo tên hoặc SKU..."
                value={searchInput}
                onChange={(e) => onSearchChange(e.target.value)}
                className="flex-1 min-w-[180px] border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />

            {/* Lọc danh mục */}
            <select
                data-testid="category-filter"
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
                <option value="">Tất cả danh mục</option>
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                        {cat.name}
                    </option>
                ))}
            </select>

            {/* Lọc trạng thái */}
            <select
                data-testid="status-filter"
                value={status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            >
                <option value="">Tất cả trạng thái</option>
                <option value="active">Đang bày bán</option>
                <option value="inactive">Tạm ngưng bán</option>
            </select>
        </div>
    );
};

export default SearchToolbar;
