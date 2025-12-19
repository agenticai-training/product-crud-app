import { useState } from "react";
import type { Product } from "../types/product";
import { truncateText, formatPrice } from "../utils/validation";

type Props = {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (id?: number) => void;
  userRole?: "guest" | "authenticated";
};

const PLACEHOLDER_IMAGE = "https://via.placeholder.com/300x200?text=No+Image";

export default function ProductCard({
  product,
  onEdit,
  onDelete,
  userRole = "authenticated",
}: Props) {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Validation and formatting per CES-13 acceptance criteria
  const displayTitle = truncateText(product.title || "Untitled Product", 200);
  const displayPrice = formatPrice(product.price);
  const displayDescription =
    userRole === "authenticated"
      ? truncateText(product.description, 1000)
      : null;

  // Handle broken/invalid image URLs
  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const imageSrc =
    imageError || !product.image ? PLACEHOLDER_IMAGE : product.image;

  return (
    <div className="product-card">
      <div className="image-container">
        {imageLoading && !imageError && (
          <div className="image-skeleton">Loading...</div>
        )}
        <img
          src={imageSrc}
          alt={displayTitle}
          onError={handleImageError}
          onLoad={handleImageLoad}
          loading="lazy"
          style={{ display: imageLoading ? "none" : "block" }}
        />
      </div>
      <div className="info">
        <h3 title={product.title}>{displayTitle}</h3>
        <p className="price">{displayPrice}</p>
        {displayDescription && (
          <p className="desc" title={product.description}>
            {displayDescription}
          </p>
        )}
        <div className="actions">
          <button onClick={() => onEdit(product)}>Edit</button>
          <button onClick={() => onDelete(product.id)}>Delete</button>
        </div>
      </div>
    </div>
  );
}
