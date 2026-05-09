<?php

$dir = __DIR__;

// Create Role Middleware
file_put_contents("$dir/app/Http/Middleware/RoleMiddleware.php", <<<EOF
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request \$request, Closure \$next, string \$role): Response
    {
        if (!\$request->user() || \$request->user()->role !== \$role) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized or invalid role.',
                'data' => null
            ], 403);
        }

        return \$next(\$request);
    }
}
EOF);

// Register Middleware in bootstrap/app.php
$bootstrapFile = "$dir/bootstrap/app.php";
$bootstrapContent = file_get_contents($bootstrapFile);
if (strpos($bootstrapContent, 'RoleMiddleware') === false) {
    $bootstrapContent = preg_replace(
        "/->withMiddleware\(function \(Middleware \\\$middleware\) {/s",
        "->withMiddleware(function (Middleware \$middleware) {\n        \$middleware->alias(['role' => \App\Http\Middleware\RoleMiddleware::class]);",
        $bootstrapContent
    );
    file_put_contents($bootstrapFile, $bootstrapContent);
}

// Create Form Requests
$requestsContent = [
    'CategoryRequest.php' => <<<EOF
<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class CategoryRequest extends FormRequest {
    public function authorize() { return true; }
    public function rules() {
        \$id = \$this->route('category') ? \$this->route('category') : null;
        return [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string|url',
            'is_active' => 'boolean'
        ];
    }
    protected function prepareForValidation() {
        if (\$this->has('name')) {
            \$this->merge(['slug' => Str::slug(\$this->name)]);
        }
    }
}
EOF,
    'ProductRequest.php' => <<<EOF
<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class ProductRequest extends FormRequest {
    public function authorize() { return true; }
    public function rules() {
        return [
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'sale_price' => 'nullable|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'sku' => 'required|string|unique:products,sku,' . \$this->route('product'),
            'image_url' => 'nullable|string|url',
            'is_active' => 'boolean',
            'is_featured' => 'boolean'
        ];
    }
    protected function prepareForValidation() {
        if (\$this->has('name')) {
            \$this->merge(['slug' => Str::slug(\$this->name)]);
        }
    }
}
EOF,
    'OrderRequest.php' => <<<EOF
<?php
namespace App\Http\Requests;
use Illuminate\Foundation\Http\FormRequest;

class OrderRequest extends FormRequest {
    public function authorize() { return true; }
    public function rules() {
        return [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'payment_method' => 'required|string',
            'shipping_address' => 'required|string',
            'notes' => 'nullable|string'
        ];
    }
}
EOF
];

@mkdir("$dir/app/Http/Requests");
foreach ($requestsContent as $filename => $content) {
    file_put_contents("$dir/app/Http/Requests/" . $filename, $content);
}

// Write Routes
file_put_contents("$dir/routes/api.php", <<<EOF
<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\OrderController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    
    // Authenticated customer orders
    Route::post('/orders', [OrderController::class, 'store']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);

    // Admin Routes
    Route::middleware('role:admin')->group(function () {
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);
        
        Route::get('/admin/orders', [OrderController::class, 'adminIndex']);
        Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);
        Route::patch('/orders/{id}/payment', [OrderController::class, 'updatePaymentStatus']);
    });
});
EOF);

echo "Success.";
