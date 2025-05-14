const express = require('express');
const router = express.Router();
const  initializeDatabase  = require('../utils/initializeDB');

router.post('/init', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      status: 'error',
      message: 'Initialization disabled in production'
    });
  }

  const result = await initializeDatabase();
  console.log('Initialization result:', result);  

  if (!result || typeof result.success === 'undefined') {
    return res.status(500).json({
      status: 'error',
      message: 'Initialization failed: Invalid response from initializeDatabase'
    });
  }
  
  if (result.success) {
    res.json({
      status: 'success',
      statuscode: 200,
      data: { result: result.message }
    });
  } else {
    res.status(400).json({
      status: 'error',
      statuscode: 400,
      data: { result: result.message }
    });
  }
});

module.exports = router;