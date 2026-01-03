// Product Database
const products = [
    {
        id: 1,
        name: "Wireless Bluetooth Headphones",
        price: 89.99,
        originalPrice: 129.99,
        image: "assets/products/headphones.jpg",
        images: [
            "assets/products/headphones.jpg",
            "assets/products/headphones-2.jpg",
            "assets/products/headphones-3.jpg"
        ],
        description: "Premium noise-cancelling wireless headphones with 30-hour battery life, perfect for music lovers and frequent travelers.",
        category: "Electronics",
        subcategory: "Audio",
        brand: "SoundMax",
        stock: 15,
        rating: 4.5,
        reviews: 128,
        colors: ["Black", "White", "Blue", "Red"],
        sizes: ["One Size"],
        features: [
            "Active Noise Cancellation",
            "30-hour battery life",
            "Bluetooth 5.0",
            "Foldable design",
            "Built-in microphone"
        ],
        specifications: {
            "Battery Life": "30 hours",
            "Bluetooth Version": "5.0",
            "Weight": "265g",
            "Driver Size": "40mm",
            "Charging Time": "2 hours"
        },
        tags: ["headphones", "wireless", "bluetooth", "audio", "music"],
        isFeatured: true,
        isOnSale: true,
        saleEndDate: "2024-12-31"
    },
    {
        id: 2,
        name: "Smart Fitness Watch",
        price: 199.99,
        originalPrice: 249.99,
        image: "assets/products/watch.jpg",
        images: [
            "assets/products/watch.jpg",
            "assets/products/watch-2.jpg",
            "assets/products/watch-3.jpg"
        ],
        description: "Advanced smartwatch with health monitoring, GPS tracking, and smartphone notifications.",
        category: "Electronics",
        subcategory: "Wearables",
        brand: "FitTech",
        stock: 8,
        rating: 4.7,
        reviews: 256,
        colors: ["Black", "Silver", "Blue"],
        sizes: ["Small", "Medium", "Large"],
        features: [
            "Heart rate monitor",
            "GPS tracking",
            "Water resistant",
            "7-day battery",
            "Sleep tracking"
        ],
        specifications: {
            "Display": "1.4\" AMOLED",
            "Battery": "7 days",
            "Water Resistance": "50m",
            "Compatibility": "iOS & Android",
            "Sensors": "Heart rate, GPS, Accelerometer"
        },
        tags: ["smartwatch", "fitness", "wearable", "health"],
        isFeatured: true,
        isOnSale: false
    },
    {
        id: 3,
        name: "Organic Cotton T-Shirt",
        price: 24.99,
        originalPrice: 29.99,
        image: "assets/products/tshirt.jpg",
        images: [
            "assets/products/tshirt.jpg",
            "assets/products/tshirt-2.jpg",
            "assets/products/tshirt-3.jpg"
        ],
        description: "Comfortable 100% organic cotton t-shirt, perfect for everyday wear.",
        category: "Fashion",
        subcategory: "Clothing",
        brand: "EcoWear",
        stock: 50,
        rating: 4.3,
        reviews: 89,
        colors: ["White", "Black", "Gray", "Navy", "Green"],
        sizes: ["S", "M", "L", "XL", "XXL"],
        features: [
            "100% organic cotton",
            "Breathable fabric",
            "Pre-shrunk",
            "Machine washable",
            "Tag-free neck label"
        ],
        specifications: {
            "Material": "100% Organic Cotton",
            "Weight": "180 GSM",
            "Fit": "Regular",
            "Care": "Machine wash cold",
            "Origin": "Made in USA"
        },
        tags: ["tshirt", "clothing", "organic", "cotton"],
        isFeatured: true,
        isOnSale: true,
        saleEndDate: "2024-11-30"
    },
    {
        id: 4,
        name: "Ceramic Coffee Mug Set",
        price: 34.99,
        originalPrice: 39.99,
        image: "assets/products/mug.jpg",
        images: [
            "assets/products/mug.jpg",
            "assets/products/mug-2.jpg",
            "assets/products/mug-3.jpg"
        ],
        description: "Set of 4 premium ceramic coffee mugs with ergonomic handle design.",
        category: "Home",
        subcategory: "Kitchen",
        brand: "HomeEssentials",
        stock: 25,
        rating: 4.8,
        reviews: 167,
        colors: ["White", "Black", "Blue"],
        sizes: ["Standard"],
        features: [
            "Microwave safe",
            "Dishwasher safe",
            "Heat resistant",
            "Lead-free glaze",
            "Ergonomic handle"
        ],
        specifications: {
            "Capacity": "350ml",
            "Material": "Premium Ceramic",
            "Dimensions": "9.5 x 8 x 7 cm",
            "Weight": "400g per mug",
            "Set Includes": "4 mugs"
        },
        tags: ["mug", "coffee", "kitchen", "home"],
        isFeatured: false,
        isOnSale: true
    },
    {
        id: 5,
        name: "Yoga Mat Premium",
        price: 49.99,
        originalPrice: 59.99,
        image: "assets/products/yogamat.jpg",
        images: [
            "assets/products/yogamat.jpg",
            "assets/products/yogamat-2.jpg",
            "assets/products/yogamat-3.jpg"
        ],
        description: "Non-slip yoga mat with extra cushioning for maximum comfort during workouts.",
        category: "Sports",
        subcategory: "Fitness",
        brand: "FlexFit",
        stock: 12,
        rating: 4.6,
        reviews: 94,
        colors: ["Purple", "Blue", "Green", "Black"],
        sizes: ["Standard", "Extra Long"],
        features: [
            "Non-slip surface",
            "Extra thick 6mm",
            "Eco-friendly material",
            "Easy to clean",
            "Carry strap included"
        ],
        specifications: {
            "Thickness": "6mm",
            "Dimensions": "183 x 61 cm",
            "Material": "TPE foam",
            "Weight": "2.5kg",
            "Care": "Wipe clean with damp cloth"
        },
        tags: ["yoga", "fitness", "exercise", "mat"],
        isFeatured: true,
        isOnSale: false
    },
    {
        id: 6,
        name: "Wireless Mouse",
        price: 29.99,
        originalPrice: 39.99,
        image: "assets/products/mouse.jpg",
        images: [
            "assets/products/mouse.jpg",
            "assets/products/mouse-2.jpg",
            "assets/products/mouse-3.jpg"
        ],
        description: "Ergonomic wireless mouse with silent clicks and long battery life.",
        category: "Electronics",
        subcategory: "Computer",
        brand: "TechPro",
        stock: 30,
        rating: 4.4,
        reviews: 203,
        colors: ["Black", "White", "Gray"],
        sizes: ["Standard"],
        features: [
            "Wireless 2.4GHz",
            "Silent clicks",
            "12-month battery",
            "Plug-and-play",
            "Ergonomic design"
        ],
        specifications: {
            "Connection": "2.4GHz Wireless",
            "Battery": "AA x 1 (included)",
            "DPI": "1600",
            "Buttons": "3",
            "Compatibility": "Windows, Mac, Linux"
        },
        tags: ["mouse", "wireless", "computer", "accessories"],
        isFeatured: false,
        isOnSale: true
    },
    {
        id: 7,
        name: "Desk Lamp with Wireless Charger",
        price: 59.99,
        originalPrice: 79.99,
        image: "assets/products/lamp.jpg",
        images: [
            "assets/products/lamp.jpg",
            "assets/products/lamp-2.jpg",
            "assets/products/lamp-3.jpg"
        ],
        description: "Modern desk lamp with built-in wireless charger and adjustable brightness.",
        category: "Home",
        subcategory: "Lighting",
        brand: "LumaTech",
        stock: 10,
        rating: 4.9,
        reviews: 78,
        colors: ["White", "Black", "Wood"],
        sizes: ["Standard"],
        features: [
            "Wireless charging pad",
            "Adjustable brightness",
            "Color temperature control",
            "Touch controls",
            "USB port"
        ],
        specifications: {
            "Power": "15W Wireless Charging",
            "Brightness": "300-600 lumens",
            "Color Temperature": "2700K-6500K",
            "Material": "Aluminum + ABS",
            "Dimensions": "35 x 15 x 15 cm"
        },
        tags: ["lamp", "wireless", "charging", "desk"],
        isFeatured: true,
        isOnSale: true
    },
    {
        id: 8,
        name: "Backpack with USB Port",
        price: 44.99,
        originalPrice: 54.99,
        image: "assets/products/backpack.jpg",
        images: [
            "assets/products/backpack.jpg",
            "assets/products/backpack-2.jpg",
            "assets/products/backpack-3.jpg"
        ],
        description: "Water-resistant backpack with built-in USB charging port and laptop compartment.",
        category: "Fashion",
        subcategory: "Bags",
        brand: "UrbanGear",
        stock: 18,
        rating: 4.5,
        reviews: 145,
        colors: ["Black", "Gray", "Blue", "Green"],
        sizes: ["17\"", "15.6\"", "13\""],
        features: [
            "USB charging port",
            "Laptop compartment",
            "Water-resistant",
            "Multiple pockets",
            "Comfortable straps"
        ],
        specifications: {
            "Capacity": "25L",
            "Material": "Polyester",
            "Laptop Size": "Up to 17\"",
            "Weight": "0.8kg",
            "Water Resistance": "Light rain"
        },
        tags: ["backpack", "bag", "usb", "laptop"],
        isFeatured: false,
        isOnSale: true
    }
];

// Categories
const categories = [
    { id: 1, name: "Electronics", icon: "fas fa-laptop", count: 45 },
    { id: 2, name: "Fashion", icon: "fas fa-tshirt", count: 120 },
    { id: 3, name: "Home & Garden", icon: "fas fa-home", count: 89 },
    { id: 4, name: "Sports", icon: "fas fa-dumbbell", count: 67 },
    { id: 5, name: "Beauty", icon: "fas fa-spa", count: 92 },
    { id: 6, name: "Books", icon: "fas fa-book", count: 156 },
    { id: 7, name: "Toys", icon: "fas fa-gamepad", count: 78 },
    { id: 8, name: "Automotive", icon: "fas fa-car", count: 34 }
];

// Promo Codes
const promoCodes = [
    { code: "WELCOME10", discount: 10, type: "percentage", minPurchase: 0, expires: "2024-12-31" },
    { code: "SAVE20", discount: 20, type: "percentage", minPurchase: 100, expires: "2024-11-30" },
    { code: "FREESHIP", discount: 0, type: "shipping", minPurchase: 50, expires: "2024-10-31" },
    { code: "FLASH30", discount: 30, type: "percentage", minPurchase: 150, expires: "2024-09-30" }
];

// Testimonials
const testimonials = [
    { id: 1, name: "Sarah Johnson", rating: 5, text: "Amazing quality products and fast delivery! Will definitely shop again.", date: "2024-08-15" },
    { id: 2, name: "Michael Chen", rating: 4, text: "Great selection and excellent customer service. Highly recommended!", date: "2024-08-10" },
    { id: 3, name: "Emma Wilson", rating: 5, text: "Best online shopping experience ever. Prices are unbeatable!", date: "2024-08-05" },
    { id: 4, name: "David Brown", rating: 4, text: "Quality products and easy returns policy. Very satisfied!", date: "2024-08-01" }
];