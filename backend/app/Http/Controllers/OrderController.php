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
    public function store(OrderRequest $request) {
        DB::beginTransaction();
        try {
            $subtotal = 0;
            $orderItemsData = [];
            
            foreach ($request->items as $item) {
                $product = Product::findOrFail($item['product_id']);
                
                if ($product->stock < $item['quantity']) {
                    throw new \Exception("Not enough stock for product: " . $product->name);
                }
                
                $itemSubtotal = ($product->sale_price ?? $product->price) * $item['quantity'];
                $subtotal += $itemSubtotal;
                
                $orderItemsData[] = [
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->sale_price ?? $product->price,
                    'subtotal' => $itemSubtotal,
                    'product' => $product
                ];
            }
            
            $tax = $subtotal * 0.19; // 19% tax
            $shipping = 10.00; // Fixed shipping for example
            $total = $subtotal + $tax + $shipping;
            
            $order = Order::create([
                'user_id' => $request->user()->id,
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'payment_method' => $request->payment_method,
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping_cost' => $shipping,
                'total' => $total,
                'shipping_address' => $request->shipping_address,
                'notes' => $request->notes,
            ]);
            
            foreach ($orderItemsData as $item) {
                // Reduce stock
                $item['product']->decrement('stock', $item['quantity']);
                
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'subtotal' => $item['subtotal']
                ]);
            }
            
            DB::commit();
            $order->load('orderItems.product');
            return response()->json([
                'success' => true,
                'message' => 'Order placed successfully',
                'data' => new OrderResource($order)
            ], 201);
            
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => null
            ], 400);
        }
    }

    public function index(Request $request) {
        $orders = Order::where('user_id', $request->user()->id)
                       ->orderBy('created_at', 'desc')
                       ->paginate(10);
                       
        return response()->json([
            'success' => true,
            'message' => 'Orders retrieved',
            'data' => OrderResource::collection($orders)->response()->getData(true)
        ]);
    }

    public function show(Request $request, $id) {
        $order = Order::with('orderItems.product')->findOrFail($id);
        
        if ($order->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Forbidden'], 403);
        }
        
        return response()->json([
            'success' => true,
            'message' => 'Order retrieved',
            'data' => new OrderResource($order)
        ]);
    }

    // Admin Methods
    public function adminIndex(Request $request) {
        $orders = Order::with('user')->orderBy('created_at', 'desc')->paginate(15);
        return response()->json([
            'success' => true,
            'message' => 'All orders retrieved',
            'data' => OrderResource::collection($orders)->response()->getData(true)
        ]);
    }

    public function updateStatus(Request $request, $id) {
        $request->validate(['status' => 'required|in:pending,processing,shipped,delivered,cancelled']);
        $order = Order::findOrFail($id);
        $order->update(['status' => $request->status]);
        return response()->json(['success' => true, 'message' => 'Status updated', 'data' => new OrderResource($order)]);
    }

    public function updatePaymentStatus(Request $request, $id) {
        $request->validate(['payment_status' => 'required|in:unpaid,paid,refunded']);
        $order = Order::findOrFail($id);
        $order->update(['payment_status' => $request->payment_status]);
        return response()->json(['success' => true, 'message' => 'Payment status updated', 'data' => new OrderResource($order)]);
    }
}