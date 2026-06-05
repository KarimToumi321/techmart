<?php
namespace App\Http\Controllers;

use App\Models\Product;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use Illuminate\Http\Request;

class ProductController extends Controller {
    private function handleImageUpload(Request $request, array &$validatedData) {
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = time() . '_' . $file->getClientOriginalName();
            
            // Resolve the path to public/img directory inside backend
            $destinationPath = public_path('img');
            $file->move($destinationPath, $filename);
            
            // Save relative path for the database image_url column
            $validatedData['image_url'] = 'img/' . $filename;
        }
    }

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

        // Order by latest first so new products appear immediately
        $query->latest();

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
        $data = $request->validated();
        $this->handleImageUpload($request, $data);
        
        $product = Product::create(array_merge($data, ['slug' => $request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Product created',
            'data' => new ProductResource($product)
        ], 201);
    }

    public function update(ProductRequest $request, $id) {
        $product = Product::findOrFail($id);
        $data = $request->validated();
        $this->handleImageUpload($request, $data);

        $product->update(array_merge($data, ['slug' => $request->slug]));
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