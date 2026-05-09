export interface User { id: number; name: string; email: string; role: string; }
export interface Category { id: number; name: string; slug: string; description: string; is_active: boolean; }
export interface Product { id: number; category_id: number; category?: Category; name: string; price: number; stock: number; is_active: boolean; }