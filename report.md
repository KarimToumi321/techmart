# E-commerce Application Overview (Laravel + Angular)

## Table of Contents
1. [General Context](#1-general-context)
2. [Project Architecture](#2-project-architecture)
3. [Features Implemented](#3-features-implemented)
4. [Backend (Laravel 11 REST API)](#4-backend-laravel-11-rest-api)
    - [Database Schema Context](#database-schema-context)
    - [Key Code Snippet: Order Traversal & Stock update](#key-code-snippet-order-traversal--stock-update)
5. [Frontend (Angular 16)](#5-frontend-angular-16)
    - [Folder Structure](#folder-structure)
    - [Key Code Snippet: Component CRUD Logic](#key-code-snippet-component-crud-logic)

---

## 1. General Context
This project encapsulates the development of a complete modern e-commerce architecture leveraging a separated **Laravel 11 REST API** serving as the backend and an **Angular 16 Front-End** Single Page Application (SPA).
The primary requirements met include an operational API consumption pattern, comprehensive user/admin roles management, interactive dashboards visualization, relational databases handling, and module CRUD components.

---

## 2. Project Architecture
The project heavily enforces decoupling via a classic Frontend / Backend pattern:

- **Backend (E:/angular/webapp/backend):** Responsible for routing, validating requests via FormRequests, issuing JSON responses using exact structural paradigms (\`{ success, message, data }\`), tokenizing sessions via **Laravel Sanctum**, interacting with the SQLite database via Eloquent ORM. 
- **Frontend (E:/angular/webapp/frontend):** Built using Angular's component-based ecosystem. State representation handled through dedicated services and reactive interactions with Bootstrap providing the styling.

---

## 3. Features Implemented
- **Sanctum Authentication Model**: \`/login\` and \`/register\` protected by tokens in local storage.
- **Admin/User Middleware & Guards:** Laravel \`RoleMiddleware\` restricts endpoints manipulation. Angular \`AuthGuard\` and \`AdminGuard\` restrict client-side navigation appropriately.
- **Form Data Management**: Products and Categories manipulation using `FormsModule` (\`[(ngModel)]\`).
- **Dashboard Validation**: Simple metrics displaying the size of registered stores.
- **Relational Integrations**: Products directly fetch and identify themselves by referencing `category_id` relational constraints.

---

## 4. Backend (Laravel 11 REST API)

### Database Schema Context
- **Users**: Admin / Customer distinctions.
- **Categories**: Name, slug structure. 
- **Products**: Linked via Foreign keys \`category_id\`.
- **Orders & Order Items**: Calculations evaluating arrays, automatically rendering total values (Tax 19%).

### Key Code Snippet: Order Traversal & Stock update
\`\`\`php
// App/Http/Controllers/OrderController.php (store method inside DB Transaction)
\$subtotal = 0;
foreach (\$request->items as \$item) {
    \$product = Product::findOrFail(\$item['product_id']);
    if (\$product->stock < \$item['quantity']) {
        throw new \Exception("Not enough stock for product: " . \$product->name);
    }
    \$itemSubtotal = (\$product->sale_price ?? \$product->price) * \$item['quantity'];
    \$subtotal += \$itemSubtotal;
    // ...
}
\$tax = \$subtotal * 0.19; // 19% tax
// Save logic ... 
foreach (\$orderItemsData as \$item) {
    \$item['product']->decrement('stock', \$item['quantity']); // Crucial decrement tracking
    // ...
}
\`\`\`

---

## 5. Frontend (Angular 16)

### Folder Structure
- **\`/src/app/models\`**: Defines TypeScript Interfaces directly imitating Laravel's return objects. 
- **\`/src/app/services\`**: Contains the \`api.service.ts\` handling HTTP headers globally (appending Bearer access tokens), and \`auth.service.ts\` keeping user state utilizing \`BehaviorSubject\`.
- **\`/src/app/guards\`**: Keeps out standard users from interacting with \`/categories\` and \`/products\`.
- **\`/src/app/components\`**: Components containing HTML definitions inline to save complexity for Login, Dashboard, Categories, and Products.

### Key Code Snippet: Component CRUD Logic
\`\`\`typescript
// src/app/components/products/products.component.ts snippet
save() {
  if (this.isEdit) {
    // Updates using dynamic strings
    this.api.put(\`products/\${this.current.id}\`, this.current).subscribe(() => { this.load(); this.reset(); });
  } else {
    // Standard Object pushes 
    this.current.is_active = true;
    this.api.post('products', this.current).subscribe(() => { this.load(); this.reset(); });
  }
}
\`\`\`
*(Inline components generated programmatically reduce cross-file navigation by embedding \`@Component({ template: '...' })\`)*
