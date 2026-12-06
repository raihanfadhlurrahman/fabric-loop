export type MarketplaceMode = "B2B" | "B2C";

export type UserRole = "SUPPLIER" | "ARTISAN" | "CONSUMER" | "ADMIN";

export interface SellerSummary {
  id: string;
  name: string;
  city: string;
  phone: string;
  isVerified: boolean;
}

export interface FabricListingDTO {
  id: string;
  sellerId: string;
  seller: SellerSummary;
  title: string;
  fabricType: string;
  composition: string;
  color: string;
  widthCm: number | null;
  weightOrLength: string;
  unit: string;
  grade: string;
  defectNote: string | null;
  price: number;
  stock: number;
  ecoImpactKg: number;
  imageUrl: string;
  city: string;
  status: string;
}

export interface ReworkProductDTO {
  id: string;
  artisanId: string;
  artisan: SellerSummary;
  title: string;
  category: string;
  styleBadge: string;
  description: string;
  materials: string;
  size: string;
  price: number;
  stock: number;
  ecoImpactKg: number;
  imageUrl: string;
  city: string;
  isRework: boolean;
  status: string;
}

export interface AccountOption {
  id: string;
  name: string;
  role: string;
  city: string;
  isVerified: boolean;
}

export interface MyFabricSummary {
  id: string;
  title: string;
  grade: string;
  price: number;
  unit: string;
  stock: number;
  status: string;
}

export interface MyReworkSummary {
  id: string;
  title: string;
  category: string;
  price: number;
  stock: number;
  status: string;
}

export interface AdminPilotOverview {
  fabricCount: number;
  reworkCount: number;
  orderCount: number;
  totalGmv: number;
  accounts: AccountOption[];
}

export interface AccountHubData {
  demoAccounts: AccountOption[];
  myOrderCount: number;
  myFabrics: MyFabricSummary[];
  myReworks: MyReworkSummary[];
  adminOverview: AdminPilotOverview | null;
}
