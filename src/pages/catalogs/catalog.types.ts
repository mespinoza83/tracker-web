export interface CatalogFormState {
  name: string;
  isActive: boolean;
}

export const emptyCatalogForm: CatalogFormState = {
  name: "",
  isActive: true,
};
