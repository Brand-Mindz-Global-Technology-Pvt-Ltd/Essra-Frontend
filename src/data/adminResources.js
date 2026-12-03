// Display schemas only. Records, totals, permissions and editable fields come from APIs.
export const adminResources = {
  customers: {
    title: 'Customers',
    singular: 'Customer',
    columns: [
      ['id', 'Customer ID'],
      ['name', 'Customer name'],
      ['email', 'Email'],
      ['phone', 'Phone'],
      ['status', 'Status'],
    ],
  },
  categories: {
    title: 'Categories',
    singular: 'Category',
    columns: [
      ['id', 'Category ID'],
      ['name', 'Category name'],
      ['productCount', 'Products'],
      ['createdAt', 'Created date'],
      ['status', 'Status'],
    ],
  },
  products: {
    title: 'Products',
    singular: 'Product',
    columns: [
      ['id', 'Product ID'],
      ['name', 'Product name'],
      ['category', 'Category'],
      ['price', 'Price'],
      ['status', 'Stock status'],
    ],
  },
  orders: {
    title: 'Orders',
    singular: 'Order',
    columns: [
      ['id', 'Order ID'],
      ['customer', 'Customer'],
      ['total', 'Total'],
      ['createdAt', 'Order date'],
      ['status', 'Status'],
    ],
  },
  inventory: {
    title: 'Inventory',
    singular: 'Item',
    columns: [
      ['id', 'SKU'],
      ['product', 'Product'],
      ['category', 'Category'],
      ['quantity', 'Quantity'],
      ['status', 'Stock status'],
    ],
  },
  banners: {
    title: 'Banners',
    singular: 'Banner',
    columns: [
      ['id', 'Banner ID'],
      ['title', 'Banner title'],
      ['placement', 'Placement'],
      ['updatedAt', 'Updated'],
      ['status', 'Status'],
    ],
  },
  pages: {
    title: 'Pages',
    singular: 'Page',
    columns: [
      ['id', 'Page ID'],
      ['title', 'Page title'],
      ['type', 'Type'],
      ['updatedAt', 'Updated'],
      ['status', 'Status'],
    ],
  },
  testimonials: {
    title: 'Testimonials',
    singular: 'Testimonial',
    columns: [
      ['id', 'ID'],
      ['content', 'Testimonial'],
      ['placement', 'Placement'],
      ['updatedAt', 'Updated'],
      ['status', 'Status'],
    ],
  },
};
