import express from 'express';
import cors from 'cors';
import axios from 'axios';

import https from 'https';

const app = express();
const PORT = 3000;

// Create an HTTPS agent that ignores SSL certificate errors
const httpsAgent = new https.Agent({  
  rejectUnauthorized: false
});

app.use(cors());
app.use(express.json());

app.post('/api/proxy', async (req, res) => {
  const { url, cookie } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  try {
    console.log(`Proxying request to: ${url}`);
    const response = await axios.get(url, {
      httpsAgent: httpsAgent,
      headers: {
        'Cookie': cookie || '',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Proxy Error:', error.message);
    if (error.response) {
      res.status(error.response.status).json({ error: error.message, data: error.response.data });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
});
