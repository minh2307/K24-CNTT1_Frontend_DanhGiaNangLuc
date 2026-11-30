import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Pagination from "../components/Pagination.jsx";
import ProductTable from "../components/ProductTable.jsx";
import SearchToolbar from "../components/SearchToolbar.jsx";
import useDebounce from "../hooks/useDebounce.js";
import useProductSearch from "../hooks/useProductSearch.js";

const PAGE_LIMIT = 15;

/**
 * Chuyển giá trị từ URL thành số trang hợp lệ (>= 1, số nguyên dương).
 * Trả về 1 nếu không hợp lệ.
 */
const parsePositivePage = (value) => {
    if (typeof value !== "string") return 1;
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return 1;
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num >= 1 ? num : 1;
};

const ProductsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // ── URL state (nguồn sự thật) ──────────────────────────────────────────────
    const [searchParams, setSearchParams] = useSearchParams();

    const rawQ = searchParams.get("q") ?? "";
    const urlCategory = searchParams.get("category") ?? "";
    const urlStatus = searchParams.get("status") ?? "";
    const urlPage = parsePositivePage(searchParams.get("page"));

    // ── Local state cho ô nhập (chưa debounce, phản hồi ngay với UI) ──────────
    const [searchInput, setSearchInput] = useState(rawQ);

    // Debounce 450ms trước khi ghi vào URL / gọi API
    const debouncedQ = useDebounce(searchInput, 450);

    // ── Đồng bộ ô nhập khi URL thay đổi từ bên ngoài (Back/Forward) ───────────
    useEffect(() => {
        setSearchInput(rawQ);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [rawQ]);

    // ── Ghi debounced search vào URL, reset về trang 1 ────────────────────────
    useEffect(() => {
        const trimmed = debouncedQ.trim();
        const currentQ = searchParams.get("q") ?? "";
        if (trimmed === currentQ) return; // không thay đổi → không ghi

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (trimmed) {
                    next.set("q", trimmed);
                } else {
                    next.delete("q");
                }
                next.set("page", "1");
                return next;
            },
            { replace: true }
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedQ]);

    // ── Handlers cho filter / phân trang → ghi URL, reset trang 1 khi lọc ─────
    const handleCategoryChange = (value) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) {
                next.set("category", value);
            } else {
                next.delete("category");
            }
            next.set("page", "1");
            return next;
        });
    };

    const handleStatusChange = (value) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) {
                next.set("status", value);
            } else {
                next.delete("status");
            }
            next.set("page", "1");
            return next;
        });
    };

    const handlePagePrev = () => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(Math.max(1, urlPage - 1)));
            return next;
        });
    };

    const handlePageNext = (totalPages) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("page", String(Math.min(totalPages, urlPage + 1)));
            return next;
        });
    };

    // ── Danh mục (cho SearchToolbar) ──────────────────────────────────────────
    const [categories, setCategories] = useState([]);
    const [categoryMap, setCategoryMap] = useState({});
    const [categoryTick, setCategoryTick] = useState(0);

    useEffect(() => {
        let active = true;
        api
            .get("/categories")
            .then((res) => {
                if (!active || !Array.isArray(res.data)) return;
                setCategories(res.data);
                const nextMap = {};
                res.data.forEach((c) => {
                    nextMap[c.id] = c.name;
                });
                setCategoryMap(nextMap);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [categoryTick]);

    // ── Toast ──────────────────────────────────────────────────────────────────
    const [toast, setToast] = useState(() => location.state?.toast || "");

    useEffect(() => {
        if (location.state?.toast) {
            setToast(location.state.toast);
            navigate(location.pathname + location.search, {
                replace: true,
                state: null,
            });
        }
    }, [location.pathname, location.search, location.state, navigate]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(""), 3000);
        return () => clearTimeout(timer);
    }, [toast]);

    // ── Xoá sản phẩm ──────────────────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    const handleCloseDialog = () => {
        if (deleting) return;
        setDeleteTarget(null);
        setDeleteError("");
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget || deleting) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await api.delete(`/products/${deleteTarget.id}`);
            setDeleteTarget(null);
            setToast("Đã xoá sản phẩm");
            refetch();
        } catch (err) {
            setDeleteError(
                err.response?.data?.message || err.message || "Xoá sản phẩm thất bại"
            );
        } finally {
            setDeleting(false);
        }
    };

    // ── Gọi API danh sách (dùng URL làm tham số) ───────────────────────────────
    const q = (searchParams.get("q") ?? "").trim();

    const {
        data: products,
        total,
        loading,
        error,
        refetch,
    } = useProductSearch({
        q,
        category: urlCategory,
        status: urlStatus,
        page: urlPage,
        limit: PAGE_LIMIT,
    });

    const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

    const handleRetry = () => {
        if (Object.keys(categoryMap).length === 0) {
            setCategoryTick((prev) => prev + 1);
        }
        refetch();
    };

    return (
        <>
            {/* Toast thông báo */}
            {toast && (
                <div data-testid="toast" role="status" className="toast">
                    {toast}
                </div>
            )}

            {/* Tiêu đề + nút Thêm */}
            <div className="page-header">
                <h1 className="page-title">Sản phẩm</h1>
                <button
                    type="button"
                    data-testid="add-button"
                    className="btn btn--primary"
                    onClick={() => navigate("/products/new")}
                >
                    Thêm sản phẩm
                </button>
            </div>

            {/* Thanh tìm kiếm & lọc (Mục 4.3.1) */}
            <SearchToolbar
                searchInput={searchInput}
                onSearchChange={(val) => setSearchInput(val)}
                category={urlCategory}
                onCategoryChange={handleCategoryChange}
                status={urlStatus}
                onStatusChange={handleStatusChange}
                categories={categories}
            />

            {/* Trạng thái tải */}
            {loading && (
                <div data-testid="loading" className="state-box">
                    Đang tải dữ liệu...
                </div>
            )}

            {/* Trạng thái lỗi */}
            {!loading && error && (
                <div className="state-box state-box--error">
                    <p data-testid="error-message">{error}</p>
                    <button
                        type="button"
                        data-testid="retry-button"
                        className="btn btn--primary"
                        onClick={handleRetry}
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {/* Trạng thái rỗng */}
            {!loading && !error && products.length === 0 && (
                <div data-testid="empty-state" className="state-box">
                    Chưa có sản phẩm nào.
                </div>
            )}

            {/* Bảng sản phẩm */}
            {!loading && !error && products.length > 0 && (
                <ProductTable
                    products={products}
                    categoryMap={categoryMap}
                    onEdit={(id) => navigate(`/products/${id}/edit`)}
                    onDelete={(product) => {
                        setDeleteError("");
                        setDeleteTarget(product);
                    }}
                />
            )}

            {/* Phân trang (Mục 4.3.2) – hiện kể cả khi đang tải để không bị giật layout */}
            {!error && (
                <Pagination
                    page={urlPage}
                    totalPages={totalPages}
                    onPrev={handlePagePrev}
                    onNext={() => handlePageNext(totalPages)}
                />
            )}

            {/* Hộp xác nhận xoá */}
            <ConfirmDialog
                product={deleteTarget}
                deleting={deleting}
                error={deleteError}
                onCancel={handleCloseDialog}
                onConfirm={handleConfirmDelete}
            />
        </>
    );
};

export default ProductsPage;
