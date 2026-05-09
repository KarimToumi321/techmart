<?php
namespace App\Http\Controllers;

use App\Models\Category;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;

class CategoryController extends Controller {
    public function index() {
        $categories = Category::where('is_active', true)->get();
        return response()->json([
            'success' => true,
            'message' => 'Categories retrieved',
            'data' => CategoryResource::collection($categories)
        ]);
    }

    public function show($slug) {
        $category = Category::with(['products' => function($query) {
            $query->where('is_active', true);
        }])->where('slug', $slug)->firstOrFail();
        
        return response()->json([
            'success' => true,
            'message' => 'Category retrieved',
            'data' => new CategoryResource($category)
        ]);
    }

    public function store(CategoryRequest $request) {
        $category = Category::create(array_merge($request->validated(), ['slug' => $request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Category created',
            'data' => new CategoryResource($category)
        ], 201);
    }

    public function update(CategoryRequest $request, $id) {
        $category = Category::findOrFail($id);
        $category->update(array_merge($request->validated(), ['slug' => $request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Category updated',
            'data' => new CategoryResource($category)
        ]);
    }

    public function destroy($id) {
        $category = Category::findOrFail($id);
        $category->delete();
        return response()->json([
            'success' => true,
            'message' => 'Category deleted',
            'data' => null
        ]);
    }
}