import CatalogPage from "./CatalogPage";

export default function ProductTypes() {
  return (
    <CatalogPage
      kind="product-types"
      title="Tipos de Producto"
      itemLabel="Tipo de producto"
      permissionPrefix="catalogs.product-types"
    />
  );
}
