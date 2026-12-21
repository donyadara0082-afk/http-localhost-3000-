export type ProductUnit = "weight" | "quantity" | "package";

export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  price: number;
  unit: ProductUnit;
  options: {
    label: string;
    value: number;
  }[];
  stock: number;
  isActive: boolean;
}

export const products: Product[] = [];
