export async function onRequestPost(context) {
  try {
    const { cart } = await context.request.json();
    
    // Validate cart
    if (!cart || cart.length === 0) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Cart is empty' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Calculate total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Generate order ID
    const orderId = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    
    // In production, you would:
    // - Validate inventory
    // - Process payment via Stripe/PayPal
    // - Save order to database (Cloudflare D1/KV)
    // - Send confirmation email
    
    // For demo, just return success
    return new Response(JSON.stringify({
      success: true,
      orderId: orderId,
      total: total.toFixed(2),
      message: 'Order placed successfully!'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
