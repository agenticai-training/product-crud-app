import { useState } from "react";
import {
  useAllProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
} from "../hooks/useProducts";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import ProductForm from "../components/ProductForm";
import type { Product } from "../types/product";

const PER_PAGE = 6;

export default function ProductsPage() {
  const {
    data: products = [] as Product[],
    isLoading,
    error,
    refetch,
  } = useAllProducts();
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const del = useDeleteProduct();

  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Product | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  // CES-13: User role for access control (currently defaulted to authenticated)
  const [userRole] = useState<"guest" | "authenticated">("authenticated");

  const start = (page - 1) * PER_PAGE;
  const paginated = products.slice(start, start + PER_PAGE);

  async function handleCreate(data: Product) {
    try {
      await create.mutateAsync(data);
      setShowForm(false);
    } catch (e) {
      alert("Create failed");
    }
  }

  async function handleUpdate(data: Product) {
    try {
      await update.mutateAsync({ id: data.id!, data });
      setEditing(undefined);
      setShowForm(false);
    } catch (e) {
      alert("Update failed");
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!confirm("Delete this product?")) return;
    try {
      await del.mutateAsync(id);
    } catch (e) {
      alert("Delete failed");
    }
  }

  // CES-13: Enhanced loading state with spinner
  if (isLoading) {
    return (
      <div
        className="loading-container"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "400px",
        }}
      >
        <div
          className="spinner"
          style={{
            border: "4px solid #f3f3f3",
            borderTop: "4px solid #3498db",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            animation: "spin 1s linear infinite",
          }}
        />
        <p style={{ marginTop: "20px" }}>Loading products...</p>
      </div>
    );
  }

  // CES-13: Enhanced error state with retry option
  if (error) {
    return (
      <div
        className="error-container"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "400px",
          padding: "20px",
        }}
      >
        <h3 style={{ color: "#e74c3c" }}>Failed to load products</h3>
        <p style={{ marginBottom: "20px" }}>{error.message}</p>
        <button
          onClick={() => refetch()}
          style={{
            padding: "10px 20px",
            backgroundColor: "#3498db",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="products-page">
      <div className="products-header">
        <h2>Products</h2>
        <div>
          <button
            onClick={() => {
              setEditing(undefined);
              setShowForm(true);
            }}
          >
            Add Product
          </button>
        </div>
      </div>

      {showForm && (
        <ProductForm
          initial={editing}
          onCancel={() => {
            setShowForm(false);
            setEditing(undefined);
          }}
          onSubmit={editing ? handleUpdate : handleCreate}
        />
      )}

      <div className="products-grid">
        {paginated.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onEdit={(prod) => {
              setEditing(prod);
              setShowForm(true);
            }}
            onDelete={handleDelete}
            userRole={userRole}
          />
        ))}
      </div>

      {products.length > PER_PAGE && (
        <Pagination
          current={page}
          total={products.length}
          perPage={PER_PAGE}
          onChange={setPage}
        />
      )}
    </div>
  );
}
