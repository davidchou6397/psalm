// api/recommend.js - Vercel Serverless Function
const https = require('https');

// 本地備用推薦
const psalmsData = [
  { number: 1, keywords: ["義人", "蒙福"], mood: ["平安", "喜樂"] },
  { number: 23, keywords: ["引導", "安慰"], mood: ["平安", "安慰", "信靠"] },
  { number: 27, keywords: ["勇氣", "信心"], mood: ["勇氣", "盼望"] },
  { number: 46, keywords: ["避難", "力量"], mood: ["平安", "安全"] },
  { number: 51, keywords: ["悔改", "憐憫"], mood: ["悔改", "謙卑"] },
  { number: 91, keywords: ["保護", "安全"], mood: ["安全", "信靠"] },
  { number: 103, keywords: ["讚美", "恩典"], mood: ["感恩", "喜樂"] },
  { number: 121, keywords: ["保護", "看顧"], mood: ["平安", "信靠"] },
  { number: 139, keywords: ["全知", "創造"], mood: ["敬畏", "親密"] },
];

function localRecommend(mood) {
  const matches = psalmsData.filter(p => 
    p.mood.some(m => mood.includes(m)) || 
    p.keywords.some(k => mood.includes(k))
  ).slice(0, 3);
  
  if (matches.length === 0) {
    return [psalmsData[1], psalmsData[0], psalmsData[2]];
  }
  
  const result = {
    recommendations: matches.map(p => ({
      number: p.number,
      reason: `根據您的心境，這篇詩篇可能會帶來安慰與力量`
    }))
  };
  
  return {
    content: [{
      type: 'text',
      text: JSON.stringify(result)
    }]
  };
}

function makeOpenAIRequest(mood, apiKey) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{
        role: 'user',
        content: mood
      }],
      max_tokens: 500,
      temperature: 0.7
    });

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'Authorization': `Bearer ${apiKey}`
      }
    };

    const req = https.request(options, (response) => {
      let data = '';
      response.on('data', (chunk) => { data += chunk; });
      response.on('end', () => {
        if (response.statusCode === 200) {
          try {
            const result = JSON.parse(data);
            resolve({
              content: [{
                type: 'text',
                text: result.choices[0].message.content
              }]
            });
          } catch (e) {
            reject(new Error('無法解析 API 回應'));
          }
        } else {
          reject(new Error(`API 錯誤 (${response.statusCode})`));
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('連接超時'));
    });
    req.on('error', (error) => reject(error));
    req.write(postData);
    req.end();
  });
}

module.exports = async (req, res) => {
  // CORS 設定
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { mood } = req.body;
    
    if (!mood) {
      return res.status(400).json({ error: '請提供心情描述' });
    }

    console.log('收到推薦請求:', mood.substring(0, 50));

    // 嘗試使用 OpenAI API
    if (process.env.OPENAI_API_KEY) {
      try {
        const data = await makeOpenAIRequest(mood, process.env.OPENAI_API_KEY);
        console.log('✅ OpenAI 成功');
        return res.json(data);
      } catch (error) {
        console.log('⚠️ OpenAI 失敗，使用本地備用');
      }
    }
    
    // 本地備用
    const localResult = localRecommend(mood);
    console.log('✅ 本地推薦');
    return res.json(localResult);
    
  } catch (error) {
    console.error('錯誤:', error);
    return res.status(500).json({ 
      error: '推薦服務暫時無法使用',
      message: error.message 
    });
  }
};
