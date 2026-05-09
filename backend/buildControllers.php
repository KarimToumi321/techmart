<?php

$dir = __DIR__;

// Create API Resources
$resourcesContent = [
    'CategoryResource.php' => <<<EOF
<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource {
    public function toArray(Request \$request): array {
        return [
            'id' => \$this->id,
            'name' => \$this->name,
            'slug' => \$this->slug,
            'description' => \$this->description,
            'image_url' => \$this->image_url,
            'is_active' => (bool) \$this->is_active,
            'products' => ProductResource::collection(\$this->whenLoaded('products')),
            'created_at' => \$this->created_at,
            'updated_at' => \$this->updated_at,
        ];
    }
}
EOF,
    'ProductResource.php' => <<<EOF
<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource {
    public function toArray(Request \$request): array {
        return [
            'id' => \$this->id,
            'category_id' => \$this->category_id,
            'category' => new CategoryResource(\$this->whenLoaded('category')),
            'name' => \$this->name,
            'slug' => \$this->slug,
            'description' => \$this->description,
            'price' => \$this->price,
            'sale_price' => \$this->sale_price,
            'stock' => \$this->stock,
            'sku' => \$this->sku,
            'image_url' => \$this->image_url,
            'is_active' => (bool)\$this->is_active,
            'is_featured' => (bool)\$this->is_featured,
            'created_at' => \$this->created_at,
            'updated_at' => \$this->updated_at,
        ];
    }
}
EOF,
    'OrderResource.php' => <<<EOF
<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource {
    public function toArray(Request \$request): array {
        return [
            'id' => \$this->id,
            'user_id' => \$this->user_id,
            'status' => \$this->status,
            'payment_status' => \$this->payment_status,
            'payment_method' => \$this->payment_method,
            'subtotal' => \$this->subtotal,
            'tax' => \$this->tax,
            'shipping_cost' => \$this->shipping_cost,
            'total' => \$this->total,
            'shipping_address' => \$this->shipping_address,
            'notes' => \$this->notes,
            'items' => OrderItemResource::collection(\$this->whenLoaded('orderItems')),
            'created_at' => \$this->created_at,
            'updated_at' => \$this->updated_at,
        ];
    }
}
EOF,
    'OrderItemResource.php' => <<<EOF
<?php
namespace App\Http\Resources;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource {
    public function toArray(Request \$request): array {
        return [
            'id' => \$this->id,
            'product_id' => \$this->product_id,
            'product' => new ProductResource(\$this->whenLoaded('product')),
            'quantity' => \$this->quantity,
            'unit_price' => \$this->unit_price,
            'subtotal' => \$this->subtotal,
        ];
    }
}
EOF
];

@mkdir("$dir/app/Http/Resources");
foreach ($resourcesContent as $filename => $content) {
    file_put_contents("$dir/app/Http/Resources/" . $filename, $content);
}

// Create Controllers
$controllersContent = [
    'CategoryController.php' => <<<EOF
<?php
namespace App\Http\Controllers;

use App\Models\Category;
use App\Http\Requests\CategoryRequest;
use App\Http\Resources\CategoryResource;

class CategoryController extends Controller {
    public function index() {
        \$categories = Category::where('is_active', true)->get();
        return response()->json([
            'success' => true,
            'message' => 'Categories retrieved',
            'data' => CategoryResource::collection(\$categories)
        ]);
    }

    public function show(\$slug) {
        \$category = Category::with(['products' => function(\$query) {
            \$query->where('is_active', true);
        }])->where('slug', \$slug)->firstOrFail();
        
        return response()->json([
            'success' => true,
            'message' => 'Category retrieved',
            'data' => new CategoryResource(\$category)
        ]);
    }

    public function store(CategoryRequest \$request) {
        \$category = Category::create(array_merge(\$request->validated(), ['slug' => \$request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Category created',
            'data' => new CategoryResource(\$category)
        ], 201);
    }

    public function update(CategoryRequest \$request, \$id) {
        \$category = Category::findOrFail(\$id);
        \$category->update(array_merge(\$request->validated(), ['slug' => \$request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Category updated',
            'data' => new CategoryResource(\$category)
        ]);
    }

    public function destroy(\$id) {
        \$category = Category::findOrFail(\$id);
        \$category->delete();
        return response()->json([
            'success' => true,
            'message' => 'Category deleted',
            'data' => null
        ]);
    }
}
EOF,
    'ProductController.php' => <<<EOF
<?php
namespace App\Http\Controllers;

use App\Models\Product;
use App\Http\Requests\ProductRequest;
use App\Http\Resources\ProductResource;
use Illuminate\Http\Request;

class ProductController extends Controller {
    public function index(Request \$request) {
        \$query = Product::with('category')->where('is_active', true);
        
        if (\$request->has('category_id')) {
            \$query->where('category_id', \$request->category_id);
        }
        if (\$request->has('min_price')) {
            \$query->where('price', '>=', \$request->min_price);
        }
        if (\$request->has('max_price')) {
            \$query->where('price', '<=', \$request->max_price);
        }
        if (\$request->has('is_featured')) {
            \$query->where('is_featured', true);
        }
        if (\$request->has('search')) {
            \$query->where('name', 'like', '%' . \$request->search . '%');
        }

        \$products = \$query->paginate(15);
        
        return response()->json([
            'success' => true,
            'message' => 'Products retrieved',
            'data' => ProductResource::collection(\$products)->response()->getData(true)
        ]);
    }

    public function show(\$slug) {
        \$product = Product::with('category')->where('slug', \$slug)->firstOrFail();
        return response()->json([
            'success' => true,
            'message' => 'Product retrieved',
            'data' => new ProductResource(\$product)
        ]);
    }

    public function store(ProductRequest \$request) {
        \$product = Product::create(array_merge(\$request->validated(), ['slug' => \$request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Product created',
            'data' => new ProductResource(\$product)
        ], 201);
    }

    public function update(ProductRequest \$request, \$id) {
        \$product = Product::findOrFail(\$id);
        \$product->update(array_merge(\$request->validated(), ['slug' => \$request->slug]));
        return response()->json([
            'success' => true,
            'message' => 'Product updated',
            'data' => new ProductResource(\$product)
        ]);
    }

    public function destroy(\$id) {
        \$product = Product::findOrFail(\$id);
        \$product->delete();
        return response()->json([
            'success' => true,
            'message' => 'Product deleted',
            'data' => null
        ]);
    }
}
EOF,
    'OrderController.php' => <<<EOF
<?php
namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Http\Requests\OrderRequest;
use App\Http\Resources\OrderResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller {
    public function store(OrderRequest \$request) {
        DB::beginTransaction();
        try {
            \$subtotal = 0;
            \$orderItemsData = [];
            
            foreach (\$request->items as \$item) {
                \$product = Product::findOrFail(\$item['product_id']);
                
                if (\$product->stock < \$item['quantity']) {
                    throw new \Exception("Not enough stock for product: " . \$product->name);
                }
                
                \$itemSubtotal = (\$product->sale_price ?? \$product->price) * \$item['quantity'];
                \$subtotal += \$itemSubtotal;
                
                \$orderItemsData[] = [
                    'product_id' => \$product->id,
                    'quantity' => \$item['quantity'],
                    'unit_price' => \$product->sale_price ?? \$product->price,
                    'subtotal' => \$itemSubtotal,
                    'product' => \$product
                ];
            }
            
            \$tax = \$subtotal * 0.19; // 19% tax
            \$shipping = 10.00; // Fixed shipping for example
            \$total = \$subtotal + \$tax + \$shipping;
            
            \$order = Order::create([
                'user_id' => \$request->user()->id,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'payment_method' => \$request->payment_method,
                'subtotal' => \$subtotal,
                'tax' => \$tax,
                'shipping_cost' => \$shipping,
                'total' => \$total,
                'shipping_address' => \$request->shipping_address,
                'notes' => \$request->notes,
            ]);
            
            foreach (\$orderItemsData as \$item) {
                // Reduce stock
                \$item['product']->decrement('stock', \$item['quantity']);
                
                OrderItem::create([
                    'order_id' => \$order->id,
                    'product_id' => \$item['product_id'],
                    'quantity' => \$item['quantity'],
                    'unit_price' => \$item['unit_price'],
                    'subtotal' => \$item['subtotal']
                ]);
            }
            
            DB::commit();
            \$order->load('orderItems.product');
            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully',
                'data' => new OrderResource(\$order)
            ], 201);
            
        } catch (\Exception \$e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => \$e->getMessage(),
                'data' => null
            ], 400);
        }
    }

    public function index(Request \$request) {
        \$orders = Order::where('user_id', \$request->user()->id)
                       ->orderBy('created_at', 'desc')
                       ->paginate(10);
                       
        return response()->json([
            'success' => true,
            'message' => 'Orders retrieved',
            'data' => OrderResource::collection(\$orders)->response()->getData(true)
        ]);
    }

    public function show(Request \$request, \$id) {
        \$order = Order::with('orderItems.product')->findOrFail(\$id);
        
        if (\$order->user_id !== \$request->user()->id && \$request->user()->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Forbidden'], 403);
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Order retrieved',
            'data' => new OrderResource(\$order)
        ]);
    }

    // Admin Methods
    public function adminIndex(Request \$request) {
        \$orders = Order::with('user')->orderBy('created_at', 'desc')->paginate(15);
        return response()->json([
            'success' => true,
            'message' => 'All orders retrieved',
            'data' => OrderResource::collection(\$orders)->response()->getData(true)
        ]);
    }

    public function updateStatus(Request \$request, \$id) {
        \$request->validate(['status' => 'required|in:pending,processing,shipped,delivered,cancelled']);
        \$order = Order::findOrFail(\$id);
        \$order->update(['status' => \$request->status]);
        return response()->json(['success' => true, 'message' => 'Status updated', 'data' => new OrderResource(\$order)]);
    }

    public function updatePaymentStatus(Request \$request, \$id) {
        \$request->validate(['payment_status' => 'required|in:unpaid,paid,refunded']);
        \$order = Order::findOrFail(\$id);
        \$order->update(['payment_status' => \$request->payment_status]);
        return response()->json(['success' => true, 'message' => 'Payment status updated', 'data' => new OrderResource(\$order)]);
    }
}
EOF
];

foreach ($controllersContent as $filename => $content) {
    file_put_contents("$dir/app/Http/Controllers/" . $filename, $content);
}

echo "Success.";
