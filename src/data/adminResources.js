// Display schemas only. Records, totals, permissions and editable fields come from APIs.
export const adminResources = {
  offers: {title:'Offers',singular:'Coupon',columns:[['code','Coupon code'],['name','Offer name'],['discountType','Type'],['discountValue','Value'],['scope','Products'],['minimumSpend','Minimum spend (INR)'],['expiresAt','Expires (UTC)'],['uses','Uses'],['status','Status']]},
  customers: {
    title: 'Customers',
    singular: 'Customer',
    columns: [
      ['customerCode', 'Customer ID'],
      ['name', 'Customer Name'],
      ['phone', 'Mobile Number'],
      ['email', 'Email Address'],
      ['customerType', 'Customer Type'],
      ['registrationSource', 'Registration Source'],
      ['totalOrders', 'Total Orders'],
      ['purchaseTotals', 'Total Purchase Amount'],
      ['lastOrderAt', 'Last Order Date'],
      ['createdAt', 'Registration Date'],
      ['status', 'Customer Status'],
    ],
  },
  categories: {
    title: 'Categories',
    singular: 'Category',
    columns: [
      ['id', 'Category ID'],
      ['name', 'Category name'],
      ['image', 'Image'],
      ['slug', 'Slug'],
      ['parentName', 'Parent category'],
      ['status', 'Status'],
    ],
  },
  products: {
    title: 'Products',
    singular: 'Product',
    columns: [
      ['id', 'Product ID'],
      ['name', 'Product name'],
      ['image', 'Image'],
      ['categoryName', 'Category'],
      ['price', 'Price'],
      ['availability', 'Availability'],
      ['status', 'Visibility'],
    ],
  },
  orders: {
    title: 'Orders',
    singular: 'Order',
    columns: [
      ['number', 'Order ID'],
      ['channelLabel', 'Order Channel'],
      ['customer', 'Customer'],
      ['total', 'Total'],
      ['currency', 'Currency'],
      ['createdAt', 'Order date'],
      ['status', 'Status'],
    ],
  },
};
