export interface ProductVariant {
  id?: string;
  sku?: string;
  barcode?: string;
  price?: string;
  cost?: string;
  purchase_price?: string;
  stock?: number | string;
  description?: string;
  weight?: number | string;
  factory_code?: string;
  archived?: boolean;
  [key: string]: unknown;
}

export interface Product {
  id: string;
  kind?: string;
  name?: string;
  description?: string;
  type_id?: string;
  price?: string;
  taxes?: string[];
  total?: string;
  has_stock?: boolean;
  stock?: string;
  barcode?: string;
  sku?: string;
  cost?: string;
  purchase_price?: string;
  weight?: string;
  tags?: string[];
  category_id?: string;
  factory_code?: string;
  for_sale?: boolean;
  for_purchase?: boolean;
  sales_channel_id?: string;
  exp_account_id?: string;
  warehouse_id?: string;
  archived?: boolean;
  purchase_taxes?: string[];
  min_stock?: string;
  min_stock_alarm?: boolean;
  in_pos?: boolean;
  supplier_id?: string;
  variants?: ProductVariant[];
  [key: string]: unknown;
}

export type ProductCreate = Omit<Product, "id">;
export type ProductUpdate = Partial<ProductCreate>;
