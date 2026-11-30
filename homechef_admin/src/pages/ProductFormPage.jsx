import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";

const INITIAL_FORM = {
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
};

const SKU_RE = /^[A-Z]{3}\d{5}$/;

const validateForm = (form) => {
    const errors = {};
    const trimmedName = form.name.trim();
    const trimmedSku = form.sku.trim();
    const trimmedPrice = String(form.price).trim();
    const trimmedStock = String(form.stock).trim();
    const priceNum = Number(trimmedPrice);
    const stockNum = Number(trimmedStock);

    if (trimmedName.length < 3 || trimmedName.length > 100) {
        errors.name = "Tên sản phẩm bắt buộc, từ 3 đến 100 ký tự";
    }
    if (!SKU_RE.test(trimmedSku)) {
        errors.sku =
            "SKU bắt buộc đúng dạng ABC12345 (3 chữ in hoa viết liền 5 chữ số)";
    }

    if (!form.category) {
        errors.category = "Vui lòng chọn danh mục";
    }

    if (trimmedPrice === "" || !Number.isFinite(priceNum) || priceNum <= 0) {
        errors.price = "Giá phải là số lớn hơn 0";
    }
    if (trimmedStock === "" || !Number.isInteger(stockNum) || stockNum < 0) {
        errors.stock = "Tồn kho phải là số nguyên không âm";
    }

    return errors;
};

/**
 * Trang Thêm mới (/products/new) và Chỉnh sửa (/products/:id/edit) sản phẩm.
 * Dùng chung một form có thuộc tính `name` và `data-testid="field-error-<tên_trường>"`.
 */
const ProductFormPage = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [form, setForm] = useState(INITIAL_FORM);
    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notFoundError, setNotFoundError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const submittingRef = useRef(false);

    useEffect(() => {
        let active = true;

        const loadInitial = async () => {
            setLoading(true);
            setNotFoundError("");
            setSubmitError("");
            try {
                const catRes = await api.get("/categories");
                if (!active) return;
                setCategories(catRes.data || []);

                if (isEdit) {
                    const prodRes = await api.get(`/products/${id}`);
                    if (!active) return;
                    const p = prodRes.data;
                    setForm({
                        name: p.name ?? "",
                        sku: p.sku ?? "",
                        category: p.category ?? "",
                        price: String(p.price ?? ""),
                        stock: String(p.stock ?? ""),
                        status: p.status ?? "active",
                    });
                } else {
                    setForm(INITIAL_FORM);
                }
            } catch (err) {
                if (!active) return;
                if (err.response?.status === 404) {
                    setNotFoundError("Không tìm thấy sản phẩm");
                } else {
                    setSubmitError(
                        err.response?.data?.message || "Không thể tải dữ liệu",
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadInitial();

        return () => {
            active = false;
        };
    }, [id, isEdit]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (saving || submittingRef.current) return;

        const validationErrors = validateForm(form);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        submittingRef.current = true;
        setSaving(true);
        setSubmitError("");

        const payload = {
            name: form.name.trim(),
            sku: form.sku.trim(),
            category: form.category,
            price: Number(form.price),
            stock: Number(form.stock),
            status: form.status,
        };

        try {
            if (isEdit) {
                await api.put(`/products/${id}`, payload);
                navigate("/products", { state: { toast: "Đã cập nhật sản phẩm" } });
            } else {
                await api.post("/products", payload);
                navigate("/products", { state: { toast: "Đã thêm sản phẩm" } });
            }
        } catch (err) {
            const status = err.response?.status;
            const data = err.response?.data;
            if (status === 404) {
                setNotFoundError("Không tìm thấy sản phẩm");
            } else if (status === 409) {
                const field = data?.field || "sku";
                setErrors((prev) => ({
                    ...prev,
                    [field]: data?.message || "SKU đã tồn tại",
                }));
            } else if (status === 400 && data?.field) {
                setErrors((prev) => ({ ...prev, [data.field]: data.message }));
            } else {
                setSubmitError(data?.message || "Lưu sản phẩm thất bại");
            }
        } finally {
            submittingRef.current = false;
            setSaving(false);
        }
    };

    // Hiển thị trạng thái đang tải trước khi có danh mục/chi tiết sản phẩm
    if (loading) {
        return (
            <div data-testid="loading" className="state-box">
                Đang tải dữ liệu...
            </div>
        );
    }

    // Hiển thị riêng màn hình 404 khi sửa id không tồn tại
    if (notFoundError) {
        return (
            <div className="state-box state-box--error">
                <p>{notFoundError}</p>
                <button
                    type="button"
                    className="btn btn--edit"
                    onClick={() => navigate("/products")}
                >
                    Quay lại danh sách
                </button>
            </div>
        );
    }

    return (
        <section className="form-section">
            <div className="page-header">
                <h1 className="page-title">
                    {isEdit ? "Sửa sản phẩm" : "Thêm sản phẩm"}
                </h1>
                <button
                    type="button"
                    className="btn btn--edit"
                    onClick={() => navigate("/products")}
                >
                    Quay lại
                </button>
            </div>

            {/* Lỗi chung không gắn vào trường cụ thể */}
            {submitError && (
                <div className="state-box state-box--error">{submitError}</div>
            )}

            {/* Lưu ý quy ước đề: mỗi input/select có name trùng tên trường và label htmlFor gắn đúng id */}
            <form
                data-testid="product-form"
                className="product-form"
                onSubmit={handleSubmit}
                noValidate
            >
                <div className="form-group">
                    <label htmlFor="name">Tên sản phẩm</label>
                    <input
                        id="name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                    />
                    {errors.name && (
                        <p data-testid="field-error-name" className="field-error">
                            {errors.name}
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="sku">SKU</label>
                    <input
                        id="sku"
                        name="sku"
                        value={form.sku}
                        onChange={handleChange}
                        placeholder="VD: NOC00001"
                    />
                    {errors.sku && (
                        <p data-testid="field-error-sku" className="field-error">
                            {errors.sku}
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="category">Danh mục</label>
                    <select
                        id="category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                    >
                        <option value="">-- Chọn danh mục --</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                    {errors.category && (
                        <p data-testid="field-error-category" className="field-error">
                            {errors.category}
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="price">Giá (VNĐ)</label>
                    <input
                        id="price"
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={handleChange}
                    />
                    {errors.price && (
                        <p data-testid="field-error-price" className="field-error">
                            {errors.price}
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="stock">Tồn kho</label>
                    <input
                        id="stock"
                        name="stock"
                        type="number"
                        value={form.stock}
                        onChange={handleChange}
                    />
                    {errors.stock && (
                        <p data-testid="field-error-stock" className="field-error">
                            {errors.stock}
                        </p>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="status">Trạng thái</label>
                    <select
                        id="status"
                        name="status"
                        value={form.status}
                        onChange={handleChange}
                    >
                        <option value="active">Đang bán</option>
                        <option value="inactive">Ngừng bán</option>
                    </select>
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        data-testid="submit-button"
                        className="btn btn--primary"
                        disabled={saving}
                    >
                        {saving ? "Đang lưu..." : "Lưu"}
                    </button>
                </div>
            </form>
        </section>
    );
};

export default ProductFormPage;
