require('dotenv').config();
const express = require('express');
const app = express();
const evaluatorRoutes = require('./routes/evaluator');

app.use(express.json());
app.use('/api', evaluatorRoutes);

app.listen(5000, () => {
  console.log('✅ Server running on http://localhost:5000');
});
