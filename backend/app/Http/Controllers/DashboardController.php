<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use App\Models\Category;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function stats()
    {
        $revenue = Order::sum('total');

        $orders = Order::count();

        $customers = User::where('role', 'customer')->count();

        $products = Product::count();

        $ordersByStatus = Order::select(
                'status',
                DB::raw('count(*) as total')
            )
            ->groupBy('status')
            ->get();

        $productsByCategory = Category::withCount('products')
            ->get();

        return response()->json([
            'revenue' => $revenue,
            'orders' => $orders,
            'customers' => $customers,
            'products' => $products,

            'ordersByStatus' => $ordersByStatus,

            'productsByCategory' => $productsByCategory
        ]);
    }
}