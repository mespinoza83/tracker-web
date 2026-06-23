import type { ClientType } from "../../api/clients";

export interface UserOption {
  id: number;
  name?: string;
  email: string;
  isActive: boolean;
}

export interface ClientFormState {
  code: string;
  type: ClientType;
  firstName: string;
  lastName: string;
  companyName: string;
  documentType: string;
  documentNumber: string;
  email: string;
  phone: string;
  secondaryPhone: string;
  country: string;
  city: string;
  address: string;
  notes: string;
  hasPortalAccess: boolean;
  userId: string;
  isActive: boolean;
}

export const emptyClientForm: ClientFormState = {
  code: "",
  type: "PERSON",
  firstName: "",
  lastName: "",
  companyName: "",
  documentType: "",
  documentNumber: "",
  email: "",
  phone: "",
  secondaryPhone: "",
  country: "",
  city: "",
  address: "",
  notes: "",
  hasPortalAccess: false,
  userId: "",
  isActive: true,
};
