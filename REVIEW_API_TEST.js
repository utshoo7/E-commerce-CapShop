// Quick Test: Copy & paste this in browser console on a product page to test the review API

// Test 1: Check if logged in
fetch('/api/auth/customer/profile')
  .then(r => r.json())
  .then(d => console.log('Logged in as:', d))
  .catch(e => console.log('Not logged in'));

// Test 2: Get reviews for product (productId = 1, change as needed)
fetch('/api/reviews?productId=1')
  .then(r => r.json())
  .then(d => console.log('Reviews:', d));

// Test 3: Post a review (requires authentication)
fetch('/api/reviews', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    productId: 1,
    rating: 5,
    title: 'Amazing Product',
    comment: 'This product is absolutely fantastic!'
  })
})
  .then(r => r.json())
  .then(d => console.log('Posted:', d));

// Test 4: Delete a review (requires authentication, replace 1 with actual review ID)
fetch('/api/reviews/1', { method: 'DELETE' })
  .then(r => r.json())
  .then(d => console.log('Deleted:', d));
