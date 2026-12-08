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

export interface FeaturedMaker {
  id: string;
  name: string;
  role: string;
  city: string;
  isVerified: boolean;
  itemCount: number;
}

export interface PersonalHomeStats {
  id: string;
  name: string;
  role: string;
  isVerified: boolean;
  primaryCount: number;
  secondaryCount: number;
  gmv: number;
}

export interface DirectoryUserItem {
  id: string;
  name: string;
  role: string;
  city: string;
  bio: string | null;
  isVerified: boolean;
  fabricCount: number;
  reworkCount: number;
  orderCount: number;
  reviewCount: number;
}

export interface LoggedInBuyerInfo {
  id: string;
  role: string;
  name: string;
  city: string;
  address: string | null;
  phone: string;
}

export interface OrderCardItem {
  id: string;
  marketplaceType: string;
  title: string;
  unit: string;
  sellerId: string;
  sellerName: string;
  sellerCity: string;
  buyerId: string | null;
  quantity: number;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod?: string | null;
  notes: string | null;
  existingRating?: number | null;
}

export interface PaymentOrderSummary {
  id: string;
  itemTitle: string;
  sellerName: string;
  quantity: number;
  unit: string;
  subtotal: number;
  platformFee: number;
  total: number;
  paymentStatus: string;
  paymentMethod: string;
  paymentRef: string;
  paidAt: string | null;
}

export interface SupplierFabricItem {
  id: string;
  title: string;
  fabricType: string;
  composition: string;
  color: string;
  grade: string;
  defectNote: string | null;
  price: number;
  unit: string;
  stock: number;
  city: string;
  status: string;
  imageUrl: string;
}

export interface SupplierOrderItem {
  id: string;
  itemTitle: string;
  buyerName: string;
  buyerCity: string;
  quantity: number;
  unit: string;
  total: number;
  status: string;
  paymentStatus: string;
  notes: string | null;
}

export interface ArtisanReworkItem {
  id: string;
  title: string;
  category: string;
  styleBadge: string;
  materials: string;
  size: string;
  price: number;
  stock: number;
  ecoImpactKg: number;
  status: string;
  imageUrl: string;
}

export interface ArtisanOrderItem {
  id: string;
  itemTitle: string;
  buyerName: string;
  buyerCity: string;
  quantity: number;
  total: number;
  status: string;
  paymentStatus: string;
  notes: string | null;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  city: string;
  isVerified: boolean;
  purchasedSummary?: string[];
}

export interface AdminListingRow {
  id: string;
  type: "B2B" | "B2C";
  title: string;
  ownerName: string;
  city: string;
  status: string;
}

export interface AdminOrderRow {
  id: string;
  marketplaceType: string;
  itemTitle: string;
  buyerName: string;
  sellerName: string;
  total: number;
  status: string;
}

export interface AdminCityMetric {
  city: string;
  suppliers: number;
  artisans: number;
  listings: number;
}

export interface AdminTrendingItem {
  title: string;
  type: "B2B" | "B2C";
  totalQty: number;
  orderCount: number;
  totalRevenue: number;
}

export interface AdminKpiMetrics {
  activeSuppliers: number;
  activeFabrics: number;
  activeArtisans: number;
  consumerCount: number;
  conversionRate: number;
  materialVolumeSold: number;
  gmv: number;
  reworkSold: number;
  cityBreakdown: AdminCityMetric[];
  trendingItems: AdminTrendingItem[];
}
