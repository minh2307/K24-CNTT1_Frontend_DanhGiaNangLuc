/**
 * Component phân trang.
 *
 * Props:
 *   page        - trang hiện tại (bắt đầu từ 1)
 *   totalPages  - tổng số trang
 *   onPrev      - callback khi bấm nút trước
 *   onNext      - callback khi bấm nút sau
 */
const Pagination = ({ page, totalPages, onPrev, onNext }) => {
    if (totalPages <= 1) return null;

    return (
        <div
            data-testid="pagination"
            className="flex items-center justify-center gap-4 mt-6"
        >
            <button
                type="button"
                data-testid="page-prev"
                disabled={page <= 1}
                onClick={onPrev}
                className="btn btn--edit disabled:opacity-50 disabled:cursor-not-allowed"
            >
                ← Trước
            </button>

            <span
                data-testid="page-current"
                className="text-sm font-medium text-gray-700 min-w-[64px] text-center"
            >
                {page} / {totalPages}
            </span>

            <button
                type="button"
                data-testid="page-next"
                disabled={page >= totalPages}
                onClick={onNext}
                className="btn btn--edit disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Sau →
            </button>
        </div>
    );
};

export default Pagination;
