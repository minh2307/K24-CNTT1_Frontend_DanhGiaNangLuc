import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ProductTable from "../components/ProductTable.jsx";
import useProductSearch from "../hooks/useProductSearch.js";


const PAGE_LIMIT = 15;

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
    const [searchParams] = useSearchParams();
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");
    const [toast, setToast] = useState(() => location.state?.toast || "");
    const [categoryTick, setCategoryTick] = useState(0);

    const rawQ = searchParams.get("q");
    const rawPage = searchParams.get("page");
    const q = (rawQ ?? "").trim();
    const category = searchParams.get("category") ?? "";
    const status = searchParams.get("status") ?? "";
    const page = parsePositivePage(rawPage);

    const [categoryMap, setCategoryMap] = useState({});

    useEffect(() => {
        if (location.state?.toast) {
            setToast(location.state.toast);
            navigate(location.pathname + location.search, { replace: true, state: null });
        }
    }, [location.pathname, location.search, location.state, navigate]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(""), 3000);
        return () => clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        let active = true;
        api
            .get("/categories")
            .then((res) => {
                if (!active || !Array.isArray(res.data)) return;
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



    const {
        data: products,
        loading,
        error,
        refetch,
    } = useProductSearch({
        q,
        category,
        status,
        page,
        limit: PAGE_LIMIT,
    });

    const handleRetry = () => {
        if (Object.keys(categoryMap).length === 0) {
            setCategoryTick((prev) => prev + 1);
        }
        refetch();
    };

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

    return (
        <>
            {toast && (
                <div data-testid="toast" role="status" className="toast">
                    {toast}
                </div>
            )}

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

            {loading && (
                <div data-testid="loading" className="state-box">
                    Đang tải dữ liệu...
                </div>
            )}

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

            {!loading && !error && products.length === 0 && (
                <div data-testid="empty-state" className="state-box">
                    Chưa có sản phẩm nào.
                </div>
            )}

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