<?php
namespace App\Http\Controllers;

use App\Models\Product;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use Illuminate\Http\Request;

class ProductController extends Controller {
    public function index(Request $request) {
        $query = Product::with('category')->where('is_active', true);
        
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->has('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->has('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }
        if ($request->has('is_featured')) {
            $query->where('is_featured', true);
        }
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $products = $query->paginate(15);
        
        return response()->json([
            'success' => true,
            'message' => 'Products retrieved',
            'data' => ProductResource::collection($products)->response()->getData(true)
        ]);
    }

    public function show($slug) {
        $product = Product::with('category')->where('slug', $slug)->firstOrFail();
        return response()->json([
            'success' => true,
            'message' => 'Product retrieved',
            'data' => new ProductResource($product)
        ]);
    }

    public function store(ProductRequest $request) {
        $product = Product::create(array_merge($request->validated(), ['slug' => $request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Product created',
            'data' => new ProductResource($product)
        ], 201);
    }

    public function update(ProductRequest $request, $id) {
        $product = Product::findOrFail($id);
        $product->update(array_merge($request->validated(), ['slug' => $request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Product updated',
            'data' => new ProductResource($product)
        ]);
    }

    public function destroy($id) {
        $product = Product::findOrFail($id);
        $product->delete();
        return response()->json([
            'success' => true,
            'message' => 'Product deleted',
            'data' => null
        ]);
    }
}