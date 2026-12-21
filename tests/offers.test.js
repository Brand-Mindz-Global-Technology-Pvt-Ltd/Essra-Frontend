import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createServer} from 'vite';
async function setup(url){
 const dom=new JSDOM('<div id="root"></div>',{url});
 for(const key of ['window','document','navigator','HTMLElement','HTMLInputElement','HTMLDialogElement','FormData','localStorage'])Object.defineProperty(globalThis,key,{configurable:true,value:dom.window[key]});
 dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
 globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 const server=await createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});
 const {createElement:h,act}=await import('react');const {createRoot}=await import('react-dom/client');const {MemoryRouter}=await import('react-router-dom');const root=createRoot(document.getElementById('root'));
 const click=async node=>act(async()=>node.click());
 const settle=async()=>act(async()=>{await new Promise(resolve=>setTimeout(resolve,40));});
 return {dom,server,h,act,root,MemoryRouter,click,settle,close:async()=>{await act(async()=>root.unmount());await server.close();dom.window.close();}};
}
test('admin offer editor saves selected products and revision through the existing resource form',async()=>{
 const x=await setup('http://localhost/admin');const {h,act,root,MemoryRouter,click,settle}=x;
 const {default:Offers}=await x.server.ssrLoadModule('/src/pages/admin/Offers.jsx');const {adminClient}=await x.server.ssrLoadModule('/src/lib/http/adminClient.js');const original={get:adminClient.get,save:adminClient.save};let rows=[],saved;
 const fields=[{name:'code',label:'Coupon code',type:'text',required:true},{name:'name',label:'Offer name',type:'text',required:true},{name:'scope',label:'Applies to',type:'select',defaultValue:'All',options:[{value:'All',label:'All products'},{value:'Selected',label:'Selected products'}]},{name:'productIds',label:'Eligible products',type:'multiselect',options:[{value:'a',label:'Samba Rava'},{value:'b',label:'Rice Flour'}]},{name:'revision',label:'Revision',type:'hidden',defaultValue:0}];
 adminClient.get=async resource=>{assert.equal(resource,'offers');return {items:rows,total:rows.length,fields,capabilities:{create:true,update:true,delete:false},statuses:['Active','Inactive']};};
 adminClient.save=async(resource,values)=>{saved={resource,values};rows=[{id:'coupon-id',...values,status:'Active'}];};
 try{
  await act(async()=>root.render(h(MemoryRouter,null,h(Offers))));await settle();
  const add=[...document.querySelectorAll('button')].find(node=>node.textContent.includes('Add Coupon'));assert.ok(add);await click(add);
  const form=document.querySelector('dialog form');assert.ok(form);
  form.elements.namedItem('code').value='SAVE20';form.elements.namedItem('name').value='Selected products offer';form.elements.namedItem('scope').value='Selected';
  for(const option of form.elements.namedItem('productIds').options)option.selected=true;
  await act(async()=>form.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));await settle();
  assert.equal(saved.resource,'offers');assert.equal(saved.values.code,'SAVE20');assert.equal(saved.values.scope,'Selected');assert.deepEqual(saved.values.productIds,['a','b']);assert.equal(saved.values.revision,'0');assert.match(document.querySelector('tbody').textContent,/SAVE20/);
 }finally{Object.assign(adminClient,original);await x.close();}
});
test('cart applies only server coupon totals, shares them, and invalidates after changes or logout',async()=>{
 const x=await setup('http://localhost/');const {h,act,root,MemoryRouter,settle}=x;
 const {default:ShopProvider}=await x.server.ssrLoadModule('/src/components/common/ShopProvider.jsx');const {default:Cart}=await x.server.ssrLoadModule('/src/components/common/CartSidebar.jsx');const {useShop}=await x.server.ssrLoadModule('/src/hooks/ShopContext.js');const {AuthContext}=await x.server.ssrLoadModule('/src/hooks/AuthContext.js');const {accountClient}=await x.server.ssrLoadModule('/src/lib/http/accountClient.js');const original=accountClient.quoteOrder;
 const user={id:'signed-in-customer',name:'Customer'};let auth={user,checking:false,busy:false,refreshUser:async()=>user},shop,submitted;let fail=false, changedPrice=false;
 const api={products:async()=>[{id:'a',slug:'a',name:'Samba Rava',price:100,inStock:true,image:'/a.png'}]};
 accountClient.quoteOrder=async input=>{submitted=input;if(fail)throw Error('Coupon expired');if(changedPrice)return {couponCode:'SAVE10',currency:'INR',subtotal:330,discount:33,total:297};return {couponCode:'SAVE10',currency:'INR',subtotal:200,discount:20,total:180};};
 function Content(){shop=useShop();return h(Cart,{onCheckout:()=>{},onClose:()=>{}});}
 const render=()=>root.render(h(MemoryRouter,null,h(AuthContext.Provider,{value:auth},h(ShopProvider,{catalogApi:api},h(Content)))));
 try{
  await act(async()=>render());await settle();await act(async()=>shop.addToCart('a',2));
  const input=document.querySelector('.cart-sidebar-coupon input');Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,'SAVE10');await act(async()=>input.dispatchEvent(new window.Event('input',{bubbles:true})));
  await act(async()=>document.querySelector('.cart-sidebar-coupon').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));
  assert.deepEqual(submitted,{couponCode:'SAVE10',items:[{productId:'a',quantity:2}]});assert.equal(shop.appliedCoupon.total,180);assert.match(document.querySelector('.cart-sidebar-total').textContent,/180/);
  await act(async()=>shop.clearCart(user.id));assert.equal(shop.appliedCoupon,null);assert.equal(shop.selectedCouponCode,'');
  await act(async()=>shop.addToCart('a',2));await act(async()=>document.querySelector('.cart-sidebar-coupon').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));assert.equal(shop.appliedCoupon.total,180);
  await act(async()=>shop.setQuantity('a',3));assert.equal(shop.appliedCoupon,null);assert.equal(shop.couponNeedsRefresh,true);assert.equal(document.querySelector('.cart-sidebar-summary > button').disabled,true);
  await act(async()=>shop.removeCoupon());assert.equal(shop.couponNeedsRefresh,false);assert.match(document.querySelector('.cart-sidebar-total').textContent,/300/);
  changedPrice=true;await act(async()=>document.querySelector('.cart-sidebar-coupon').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));assert.equal(shop.appliedCoupon,null);assert.match(document.body.textContent,/Product prices changed/);changedPrice=false;
  fail=true;await act(async()=>document.querySelector('.cart-sidebar-coupon').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));assert.equal(shop.appliedCoupon,null);assert.match(document.body.textContent,/Coupon expired/);
  auth={...auth,user:null};await act(async()=>render());await settle();assert.equal(shop.appliedCoupon,null);assert.equal(shop.selectedCouponCode,'');
 }finally{accountClient.quoteOrder=original;await x.close();}
});

test('online-only checkout shows the server discount and sends the coupon plus net expected total',async()=>{
 const x=await setup('http://localhost/');const {h,act,root,MemoryRouter,settle}=x;
 const {default:Checkout}=await x.server.ssrLoadModule('/src/components/common/CheckoutPanel.jsx');const {ShopContext}=await x.server.ssrLoadModule('/src/hooks/ShopContext.js');const {AuthContext}=await x.server.ssrLoadModule('/src/hooks/AuthContext.js');const {accountClient}=await x.server.ssrLoadModule('/src/lib/http/accountClient.js');const old={profile:accountClient.profile,placeOrder:accountClient.placeOrder,paymentConfig:accountClient.paymentConfig,createCashfreeOrder:accountClient.createCashfreeOrder};let submitted,cleared=false;
 const user={id:'customer',name:'Customer',email:'customer@example.test',phone:'+919876543210'};
 const shop={products:[{id:'a',name:'Product',price:100,image:'/a.png'}],cart:{a:2},appliedCoupon:{couponCode:'SAVE10',discount:20,total:180},clearCart:()=>{cleared=true;},reloadCatalog:()=>{}};
 accountClient.profile=async()=>({user,addresses:[{id:'home',addressType:'Shipping',isDefault:true,recipient:'Customer',phone:user.phone,line1:'Test street',city:'Chennai',region:'Tamil Nadu',postalCode:'600053',country:'IN'}]});
 accountClient.paymentConfig=async()=>({cashfreeEnabled:true,environment:'sandbox'});
 accountClient.placeOrder=async body=>{submitted=body;return {id:'order',number:'ORDER-1',total:180,discount:20,couponCode:'SAVE10'};};
 accountClient.createCashfreeOrder=async()=>({paymentSessionId:'test-session',environment:'sandbox'});
 window.Cashfree=()=>({checkout:async()=>{}});
 try{
  await act(async()=>root.render(h(MemoryRouter,null,h(AuthContext.Provider,{value:{user}},h(ShopContext.Provider,{value:shop},h(Checkout,{onBack:()=>{}}))))));await settle();
  assert.match(document.body.textContent,/Coupon discount \(SAVE10\)/);
  await act(async()=>document.querySelector('form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));
  const place=[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Continue to secure payment'));assert.ok(place);await act(async()=>place.click());
  assert.equal(submitted.paymentMethod,'cashfree');assert.equal(submitted.couponCode,'SAVE10');assert.equal(submitted.expectedTotal,180);assert.deepEqual(submitted.items,[{productId:'a',quantity:2}]);assert.equal(cleared,false);
  assert.match(document.body.textContent,/ORDER-1/);
 }finally{Object.assign(accountClient,old);delete window.Cashfree;await x.close();}
});
