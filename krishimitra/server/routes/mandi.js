 // routes/mandi.js — Real Mandi Prices from data.gov.in
const express = require('express');
const fetch   = require('node-fetch');
const router  = express.Router();

const API_KEY = process.env.MANDI_API_KEY;
const BASE    = 'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070';

// GET /api/mandi/prices?crop=Wheat&state=Maharashtra
router.get('/prices', async (req, res) => {
  try {
    const { crop = 'Wheat', state = '', limit = 10 } = req.query;

    let url = `${BASE}?api-key=${API_KEY}&format=json&limit=${limit}`;
    if (crop)  url += `&filters[commodity]=${encodeURIComponent(crop)}`;
    if (state) url += `&filters[state]=${encodeURIComponent(state)}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data.records || data.records.length === 0) {
      return res.json({
        status: 'success',
        message: 'No data found for this crop/state',
        data: []
      });
    }

    // Clean and format the data
    const prices = data.records.map(r => ({
      state:     r.state,
      district:  r.district,
      market:    r.market,
      commodity: r.commodity,
      variety:   r.variety,
      minPrice:  r.min_price,
      maxPrice:  r.max_price,
      modalPrice:r.modal_price,  // Most common trading price
      date:      r.arrival_date
    }));

    res.json({ status: 'success', count: prices.length, data: prices });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/mandi/search?q=wheat — search crops
router.get('/search', async (req, res) => {
  try {
    const { q = 'Wheat' } = req.query;
    const url = `${BASE}?api-key=${API_KEY}&format=json&limit=20&filters[commodity]=${encodeURIComponent(q)}`;
    const response = await fetch(url);
    const data = await response.json();
    res.json({ status: 'success', data: data.records || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router; 