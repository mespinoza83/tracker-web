import CatalogPage from "./CatalogPage";

export default function ProductStatuses() {
  return (
    <CatalogPage
      kind="product-statuses"
      title="Estados del Producto"
      itemLabel="Estado del producto"
      permissionPrefix="catalogs.product-statuses"
    />
  );
}
