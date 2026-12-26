const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory storage (data resets when the server restarts)
const products = [];
let nextId = 1;

// Returns an error message, or null if the data is valid.
// With partial = true (updates), missing fields are allowed.
function validate(body, partial = false) {
  const { name, price, description } = body;

  if (!partial || name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return 'name is required and must be a non-empty string';
    }
  }
  if (!partial || price !== undefined) {
    if (typeof price !== 'number' || price < 0) {
      return 'price is required and must be a non-negative number';
    }
  }
  if (description !== undefined && typeof description !== 'string') {
    return 'description must be a string';
  }
  return null;
}

const findProduct = (id) => products.find((p) => p.id === Number(id));

// Create a product
app.post('/products', (req, res) => {
  const body = req.body || {};
  const error = validate(body);
  if (error) return res.status(400).json({ error });

  const product = {
    id: nextId++,
    name: body.name.trim(),
    price: body.price,
    description: body.description || '',
  };
  products.push(product);
  res.status(201).json(product);
});

// Get all products
app.get('/products', (req, res) => {
  res.json(products);
});

// Get a product by ID
app.get('/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// Update a product (only the fields sent are changed)
app.put('/products/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const body = req.body || {};
  const error = validate(body, true);
  if (error) return res.status(400).json({ error });

  const { name, price, description } = body;
  if (name !== undefined) product.name = name.trim();
  if (price !== undefined) product.price = price;
  if (description !== undefined) product.description = description;
  res.json(product);
});

// Delete a product
app.delete('/products/:id', (req, res) => {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const [deleted] = products.splice(index, 1);
  res.json({ message: 'Product deleted', product: deleted });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
