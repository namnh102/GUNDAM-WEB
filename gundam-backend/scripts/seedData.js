// seedData.js - Script để tạo dữ liệu mẫu cho Gundam Store
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Import models
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Sample data
const users = [
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'admin',
    phoneNumber: '0987654321',
    status: 'active',
    emailVerified: true
  },
  {
    firstName: 'Test',
    lastName: 'User',
    email: 'user@example.com',
    password: 'user123',
    role: 'customer',
    phoneNumber: '0123456789',
    status: 'active',
    emailVerified: true
  }
];

const categories = [
  {
    name: 'Gundam SD',
    slug: 'gundam-sd',
    type: 'grade',
    description: 'Super Deformed Gundam models with cute proportions',
    image: 'https://example.com/images/categories/gundam-sd.jpg',
    status: 'active'
  },
  {
    name: 'Gundam HG',
    slug: 'gundam-hg',
    type: 'grade',
    description: 'High Grade Gundam models with good detail and articulation',
    image: 'https://example.com/images/categories/gundam-hg.jpg',
    status: 'active'
  },
  {
    name: 'Gundam RG',
    slug: 'gundam-rg',
    type: 'grade',
    description: 'Real Grade Gundam models with excellent detail and articulation',
    image: 'https://example.com/images/categories/gundam-rg.jpg',
    status: 'active'
  },
  {
    name: 'Gundam MG',
    slug: 'gundam-mg',
    type: 'grade',
    description: 'Master Grade Gundam models with superior detail and articulation',
    image: 'https://example.com/images/categories/gundam-mg.jpg',
    status: 'active'
  },
  {
    name: 'Gundam PG',
    slug: 'gundam-pg',
    type: 'grade',
    description: 'Perfect Grade Gundam models with ultimate detail and features',
    image: 'https://example.com/images/categories/gundam-pg.jpg',
    status: 'active'
  },
  {
    name: 'Universal Century',
    slug: 'universal-century',
    type: 'series',
    description: 'Models from the Universal Century timeline',
    image: 'https://example.com/images/categories/uc.jpg',
    status: 'active'
  },
  {
    name: 'Cosmic Era',
    slug: 'cosmic-era',
    type: 'series',
    description: 'Models from the Cosmic Era timeline (Gundam SEED)',
    image: 'https://example.com/images/categories/ce.jpg',
    status: 'active'
  },
  {
    name: 'After Colony',
    slug: 'after-colony',
    type: 'series',
    description: 'Models from the After Colony timeline (Gundam Wing)',
    image: 'https://example.com/images/categories/ac.jpg',
    status: 'active'
  }
];

const products = [
  {
    name: 'RX-78-2 Gundam',
    sku: 'HG-RX782-001',
    slug: 'rx-78-2-gundam-hg',
    description: 'The original RX-78-2 Gundam from Mobile Suit Gundam',
    shortDescription: 'Classic first Gundam model',
    price: 350000,
    images: ['https://example.com/images/products/rx-78-2.jpg'],
    categoryName: 'Gundam HG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 15,
      status: 'in_stock',
      reorderPoint: 5
    },
    scale: '1/144',
    status: 'published',
    isFeatured: true,
    tags: ['classic', 'rx-78-2', 'amuro']
  },
  {
    name: 'Zaku II',
    sku: 'HG-ZAKU2-001',
    slug: 'zaku-ii-hg',
    description: 'MS-06 Zaku II, the iconic mass-produced mobile suit of the Principality of Zeon',
    shortDescription: 'Iconic Zeon mobile suit',
    price: 320000,
    images: ['https://example.com/images/products/zaku-ii.jpg'],
    categoryName: 'Gundam HG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 10,
      status: 'in_stock',
      reorderPoint: 3
    },
    scale: '1/144',
    status: 'published',
    isFeatured: true,
    tags: ['zaku', 'zeon', 'char']
  },
  {
    name: 'Unicorn Gundam',
    sku: 'RG-UNICORN-001',
    slug: 'unicorn-gundam-rg',
    description: 'RX-0 Unicorn Gundam from Mobile Suit Gundam Unicorn',
    shortDescription: 'Transforming Unicorn Gundam',
    price: 450000,
    images: ['https://example.com/images/products/unicorn.jpg'],
    categoryName: 'Gundam RG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 8,
      status: 'in_stock',
      reorderPoint: 3
    },
    scale: '1/144',
    status: 'published',
    isFeatured: true,
    tags: ['unicorn', 'rx-0', 'banagher']
  },
  {
    name: 'Strike Freedom Gundam',
    sku: 'MG-STRIKE-001',
    slug: 'strike-freedom-gundam-mg',
    description: 'ZGMF-X20A Strike Freedom Gundam from Mobile Suit Gundam SEED Destiny',
    shortDescription: 'Ultimate SEED Destiny Gundam',
    price: 480000,
    images: ['https://example.com/images/products/strike-freedom.jpg'],
    categoryName: 'Gundam MG',
    seriesName: 'Cosmic Era',
    stock: {
      quantity: 5,
      status: 'in_stock',
      reorderPoint: 2
    },
    scale: '1/100',
    status: 'published',
    isFeatured: true,
    tags: ['strike freedom', 'seed destiny', 'kira']
  },
  {
    name: 'Nu Gundam',
    sku: 'MG-NU-001',
    slug: 'nu-gundam-mg',
    description: 'RX-93 Nu Gundam from Mobile Suit Gundam: Char\'s Counterattack',
    shortDescription: 'Amuro\'s final Gundam',
    price: 520000,
    images: ['https://example.com/images/products/nu-gundam.jpg'],
    categoryName: 'Gundam MG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 7,
      status: 'in_stock',
      reorderPoint: 2
    },
    scale: '1/100',
    status: 'published',
    isFeatured: true,
    tags: ['nu gundam', 'rx-93', 'amuro', 'chars counterattack']
  },
  {
    name: 'Sazabi',
    sku: 'MG-SAZABI-001',
    slug: 'sazabi-mg',
    description: 'MSN-04 Sazabi from Mobile Suit Gundam: Char\'s Counterattack',
    shortDescription: 'Char\'s final mobile suit',
    price: 550000,
    images: ['https://example.com/images/products/sazabi.jpg'],
    categoryName: 'Gundam MG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 4,
      status: 'in_stock',
      reorderPoint: 2
    },
    scale: '1/100',
    status: 'published',
    isFeatured: true,
    tags: ['sazabi', 'msn-04', 'char', 'chars counterattack']
  },
  {
    name: 'Gundam Exia',
    sku: 'RG-EXIA-001',
    slug: 'gundam-exia-rg',
    description: 'GN-001 Gundam Exia from Mobile Suit Gundam 00',
    shortDescription: 'First Gundam from 00 series',
    price: 420000,
    images: ['https://example.com/images/products/exia.jpg'],
    categoryName: 'Gundam RG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 12,
      status: 'in_stock',
      reorderPoint: 4
    },
    scale: '1/144',
    status: 'published',
    isFeatured: true,
    tags: ['exia', 'gn-001', 'setsuna', 'gundam 00']
  },
  {
    name: 'Gundam Barbatos',
    sku: 'HG-BARBATOS-001',
    slug: 'gundam-barbatos-hg',
    description: 'ASW-G-08 Gundam Barbatos from Mobile Suit Gundam: Iron-Blooded Orphans',
    shortDescription: 'Main Gundam from IBO',
    price: 380000,
    images: ['https://example.com/images/products/barbatos.jpg'],
    categoryName: 'Gundam HG',
    seriesName: 'Universal Century',
    stock: {
      quantity: 20,
      status: 'in_stock',
      reorderPoint: 5
    },
    scale: '1/144',
    status: 'published',
    isFeatured: true,
    tags: ['barbatos', 'iron-blooded orphans', 'mikazuki']
  }
];

// Seed data function
const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();

    console.log('Data cleared...');

    // Create users
    const createdUsers = [];
    for (const user of users) {
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(user.password, salt);

      const newUser = await User.create({
        ...user,
        password: hashedPassword
      });

      createdUsers.push(newUser);
      console.log(`Created user: ${user.email}`);
    }

    // Create categories
    const createdCategories = [];
    for (const category of categories) {
      const newCategory = await Category.create(category);
      createdCategories.push(newCategory);
      console.log(`Created category: ${category.name}`);
    }

    // Create products
    for (const product of products) {
      // Find grade category
      const gradeCategory = createdCategories.find(cat => cat.name === product.categoryName);
      
      if (!gradeCategory) {
        console.log(`Grade category not found for product: ${product.name}`);
        continue;
      }
      
      // Find series category if specified
      let seriesCategory = null;
      if (product.seriesName) {
        seriesCategory = createdCategories.find(cat => cat.name === product.seriesName);
      }
      
      // Prepare product data
      const productData = {
        name: product.name,
        sku: product.sku,
        slug: product.slug,
        description: product.description,
        shortDescription: product.shortDescription || product.description.substring(0, 100),
        price: product.price,
        images: product.images,
        categories: {
          grade: gradeCategory._id
        },
        stock: product.stock,
        scale: product.scale,
        status: product.status,
        isFeatured: product.isFeatured,
        tags: product.tags
      };
      
      // Add series category if found
      if (seriesCategory) {
        productData.categories.series = seriesCategory._id;
      }

      const newProduct = await Product.create(productData);
      console.log(`Created product: ${product.name}`);
    }

    console.log('Data seeded successfully!');
    console.log('\nAdmin account:');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');
    console.log('\nTest user account:');
    console.log('Email: user@example.com');
    console.log('Password: user123');

    process.exit();
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

// Run the seed function
seedData();
