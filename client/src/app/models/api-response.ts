export type ProductCategory = 'electronics' | 'clothes' | 'sports';

export interface ProductImage {
  url: string;
  public_id: string | null;
}

export interface IProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  stock: number;
  image: ProductImage;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProductModel = Omit<IProduct, 'isDeleted' | 'createdAt' | 'updatedAt'>;

export type ProductFormValue = {
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  stock: number;
};

export interface IProductStat {
  _id: ProductCategory;
  count: number;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  mostExpensiveProduct: string;
}

export interface ApiProductsResponse {
  status: string;
  results: number;
  total?: number;
  page?: number;
  limit?: number;
  data: {
    products: IProduct[];
  };
}

export interface ApiProductResponse {
  status: string;
  message?: string;
  data: {
    product: IProduct;
  };
}

export interface ApiProductStatsResponse {
  status: string;
  results: number;
  data: {
    stats: IProductStat[];
  };
}
