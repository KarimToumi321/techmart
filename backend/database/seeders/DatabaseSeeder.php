<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin
        User::firstOrCreate(['email' => 'admin@test.com'], [
            'name' => 'Admin User',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        // Customer
        User::firstOrCreate(['email' => 'customer@test.com'], [
            'name' => 'Customer User',
            'password' => bcrypt('password'),
            'role' => 'customer',
        ]);

        // Categories
        $gamingCat = Category::firstOrCreate(['slug' => 'gaming'], ['name' => 'Gaming', 'description' => 'Video Games and Accessories']);
        $hardwareCat = Category::firstOrCreate(['slug' => 'hardware'], ['name' => 'Hardware', 'description' => 'PC Hardware components']);
        
        $products = [
            [
                'category_id' => $gamingCat->id,
                'name' => 'A Plague Tale',
                'slug' => Str::slug('A Plague Tale'),
                'description' => 'A Plague Tale game',
                'price' => 49.99,
                'stock' => 50,
                'image_url' => 'assets/img/aPagueTale.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $gamingCat->id,
                'name' => 'EA FC 26',
                'slug' => Str::slug('EA FC 26'),
                'description' => 'EA FC 26 football game',
                'price' => 69.99,
                'stock' => 100,
                'image_url' => 'assets/img/eafc26.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $hardwareCat->id,
                'name' => 'Gaming Screen',
                'slug' => Str::slug('Gaming Screen'),
                'description' => 'High refresh rate gaming monitor',
                'price' => 299.99,
                'stock' => 25,
                'image_url' => 'assets/img/ecran_gaming.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $gamingCat->id,
                'name' => 'Forza Horizon 6',
                'slug' => Str::slug('Forza Horizon 6'),
                'description' => 'Racing game',
                'price' => 59.99,
                'stock' => 80,
                'image_url' => 'assets/img/forza_horizon6.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $hardwareCat->id,
                'name' => 'Gaming Case',
                'slug' => Str::slug('Gaming Case'),
                'description' => 'RGB PC Case',
                'price' => 120.00,
                'stock' => 10,
                'image_url' => 'assets/img/gaming_case.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $hardwareCat->id,
                'name' => 'Gaming Headset',
                'slug' => Str::slug('Gaming Headset'),
                'description' => 'Over-ear gaming headphones',
                'price' => 89.99,
                'stock' => 40,
                'image_url' => 'assets/img/headset.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $hardwareCat->id,
                'name' => '16GB RAM Sticks',
                'slug' => Str::slug('16GB RAM Sticks'),
                'description' => '2x8GB DDR4 RAM',
                'price' => 75.00,
                'stock' => 60,
                'image_url' => 'assets/img/ram_sticks.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $hardwareCat->id,
                'name' => 'Ryzen Processor',
                'slug' => Str::slug('Ryzen Processor'),
                'description' => 'AMD Ryzen Processor',
                'price' => 250.00,
                'stock' => 15,
                'image_url' => 'assets/img/ryzen_processor.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $gamingCat->id,
                'name' => 'Stray',
                'slug' => Str::slug('Stray'),
                'description' => 'Stray cat game',
                'price' => 29.99,
                'stock' => 100,
                'image_url' => 'assets/img/stray.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $gamingCat->id,
                'name' => 'Xbox Controller',
                'slug' => Str::slug('Xbox Controller'),
                'description' => 'Wireless Xbox Controller',
                'price' => 59.99,
                'stock' => 45,
                'image_url' => 'assets/img/xbox_controller.jpg',
                'is_active' => true,
            ],
            [
                'category_id' => $gamingCat->id,
                'name' => 'Xbox Series S',
                'slug' => Str::slug('Xbox Series S'),
                'description' => 'Next-gen console',
                'price' => 299.99,
                'stock' => 20,
                'image_url' => 'assets/img/xbox_seriesS.jpg',
                'is_active' => true,
            ],
        ];

        foreach ($products as $prod) {
            Product::firstOrCreate(['slug' => $prod['slug']], $prod);
        }

        // Categories
        $categories = [
            'Laptops & Workstations' => 'High-performance laptops for dev & design',
            'Servers & Networking' => 'Enterprise-grade racks and switches',
            'PC Components' => 'CPUs, GPUs, and Motherboards',
            'Monitors & Displays' => '4K, Ultrawide, and high-refresh screens',
            'Storage Solutions' => 'NVMe SSDs, NAS enclosures, and HDDs',
        ];

        $catMap = [];
        foreach ($categories as $name => $desc) {
            $cat = Category::firstOrCreate(['slug' => Str::slug($name)], [
                'name' => $name,
                'description' => $desc,
                'is_active' => true,
            ]);
            $catMap[$name] = $cat->id;
        }

        // Products
        $products = [
            [
                'category_id' => $catMap['Laptops & Workstations'],
                'name' => 'MacBook Pro 16" M3 Max',
                'sku' => 'MBP-M3MAX-16',
                'description' => '16-core CPU, 40-core GPU, 48GB unified memory, 1TB SSD.',
                'price' => 3499.00,
                'stock' => 15,
            ],
            [
                'category_id' => $catMap['Laptops & Workstations'],
                'name' => 'Dell Precision 5480 Mobile Workstation',
                'sku' => 'DELL-P5480',
                'description' => 'Intel Core i9-13900H, NVIDIA RTX 3000 Ada, 64GB RAM.',
                'price' => 2899.99,
                'stock' => 8,
            ],
            [
                'category_id' => $catMap['PC Components'],
                'name' => 'NVIDIA GeForce RTX 4090 24GB',
                'sku' => 'GPU-4090-24G',
                'description' => 'The ultimate GeForce GPU for gaming and creation.',
                'price' => 1599.00,
                'stock' => 5,
            ],
            [
                'category_id' => $catMap['PC Components'],
                'name' => 'AMD Ryzen 9 7950X3D',
                'sku' => 'CPU-AMD-7950X3D',
                'description' => '16-Core, 32-Thread Desktop Processor.',
                'price' => 599.00,
                'stock' => 25,
            ],
            [
                'category_id' => $catMap['Monitors & Displays'],
                'name' => 'LG UltraGear 38" Curved WQHD+',
                'sku' => 'MON-LG-38',
                'description' => 'Nano IPS 1ms (GtG) with 144Hz (160Hz O/C).',
                'price' => 1299.99,
                'stock' => 12,
            ],
            [
                'category_id' => $catMap['Storage Solutions'],
                'name' => 'Samsung 990 PRO 2TB PCIe 4.0 NVMe',
                'sku' => 'SSD-SAM-990-2TB',
                'description' => 'Speeds up to 7450/6900 MB/s seq. read/write.',
                'price' => 179.99,
                'stock' => 100,
            ],
            [
                'category_id' => $catMap['Servers & Networking'],
                'name' => 'Ubiquiti UniFi Dream Machine Pro',
                'sku' => 'NET-UDM-PRO',
                'description' => 'All-in-one enterprise security gateway & network appliance.',
                'price' => 379.00,
                'stock' => 20,
            ]
        ];

        foreach ($products as $p) {
            Product::firstOrCreate(['sku' => $p['sku']], array_merge($p, [
                'slug' => Str::slug($p['name']),
                'is_active' => true,
                'is_featured' => true,
            ]));
        }
    }
}
