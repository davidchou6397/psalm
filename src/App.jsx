import React, { useState, useEffect } from 'react';
import './App.css';

// 完整的詩篇數據
const psalmsData = [
  { number: 1, title: "有福之人", keywords: ["義人", "蒙福", "穩固", "成功"], theme: "義人的道路", mood: ["平安", "喜樂"] },
  { number: 23, title: "耶和華是我的牧者", keywords: ["引導", "安慰", "保護", "供應"], theme: "神的看顧", mood: ["平安", "安慰", "信靠"] },
  { number: 27, title: "耶和華是我的亮光", keywords: ["勇氣", "信心", "拯救", "保護"], theme: "勇氣與信心", mood: ["勇氣", "盼望"] },
  { number: 46, title: "神是我們的避難所", keywords: ["避難", "力量", "幫助", "安穩"], theme: "神的保護", mood: ["平安", "安全"] },
  { number: 51, title: "求神赦免", keywords: ["悔改", "憐憫", "潔淨", "更新"], theme: "認罪悔改", mood: ["悔改", "謙卑"] },
  { number: 91, title: "在至高者隱密處", keywords: ["保護", "安全", "信靠", "拯救"], theme: "神的庇護", mood: ["安全", "信靠"] },
  { number: 103, title: "稱頌耶和華", keywords: ["讚美", "恩典", "慈愛", "赦免"], theme: "神的慈愛", mood: ["感恩", "喜樂"] },
  { number: 119, title: "神話語的寶貴", keywords: ["話語", "真理", "引導", "智慧"], theme: "神的話語", mood: ["渴慕", "順服"] },
  { number: 121, title: "保護的應許", keywords: ["保護", "看顧", "幫助", "拯救"], theme: "神的保護", mood: ["平安", "信靠"] },
  { number: 139, title: "神的全知", keywords: ["全知", "創造", "奇妙", "同在"], theme: "神的無所不知", mood: ["敬畏", "親密"] },
];

function App() {
  const [mood, setMood] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPsalm, setSelectedPsalm] = useState(null);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem('favorites');
    if (saved) {
      setFavorites(JSON.parse(saved));
    }
  }, []);

  // AI 推薦功能 - 呼叫 Vercel API
  const handleRecommend = async () => {
    if (!mood.trim()) return;
    
    setLoading(true);
    
    try {
      // 呼叫 Vercel Serverless Function
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mood: `使用者現在的心情或需求是：「${mood}」

請從以下詩篇中推薦最合適的 3 篇，並說明推薦原因：

${psalmsData.map(p => `詩篇 ${p.number}:${p.title} - ${p.theme} (關鍵詞：${p.keywords.join('、')})`).join('\n')}

請以 JSON 格式回應，格式如下：
{
  "recommendations": [
    {
      "number": 詩篇編號,
      "reason": "推薦原因（50字以內）"
    }
  ]
}

只回傳 JSON，不要其他文字。`
        })
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const content = data.content[0].text;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        const recs = result.recommendations.map(rec => ({
          ...psalmsData.find(p => p.number === rec.number),
          reason: rec.reason
        }));
        setRecommendations(recs);
      }
    } catch (error) {
      console.error('推薦失敗:', error);
      // 備用本地推薦
      const localRecs = psalmsData
        .filter(p => p.mood.some(m => mood.includes(m)))
        .slice(0, 3);
      setRecommendations(localRecs.map(p => ({ ...p, reason: '根據您的心情匹配' })));
    }
    
    setLoading(false);
  };

  const toggleFavorite = (psalmNumber) => {
    const newFavorites = favorites.includes(psalmNumber)
      ? favorites.filter(n => n !== psalmNumber)
      : [...favorites, psalmNumber];
    
    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  const getDailyPsalm = () => {
    const today = new Date().getDate();
    const psalm = psalmsData[today % psalmsData.length];
    setSelectedPsalm(psalm);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-bg"></div>
        <div className="header-content">
          <h1 className="title">詩篇靈感</h1>
          <p className="subtitle">AI 智能推薦 · 心靈的安慰</p>
        </div>
      </header>

      <main className="main">
        <div className="quick-actions">
          <button onClick={getDailyPsalm} className="action-btn daily">
            <span className="icon">📅</span>
            <span>今日詩篇</span>
          </button>
          <button onClick={() => setSelectedPsalm(psalmsData[Math.floor(Math.random() * psalmsData.length)])} className="action-btn random">
            <span className="icon">🎲</span>
            <span>隨機推薦</span>
          </button>
        </div>

        <div className="search-section">
          <div className="search-box">
            <input
              type="text"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              placeholder="描述您的心情或需求..."
              className="search-input"
              onKeyPress={(e) => e.key === 'Enter' && handleRecommend()}
            />
            <button 
              onClick={handleRecommend} 
              className="search-btn"
              disabled={loading || !mood.trim()}
            >
              {loading ? '思考中...' : '尋找詩篇'}
            </button>
          </div>
          <div className="mood-tags">
            {['平安', '喜樂', '憂傷', '感恩', '勇氣', '盼望', '悔改', '讚美'].map(tag => (
              <button 
                key={tag} 
                onClick={() => setMood(tag)}
                className="mood-tag"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {recommendations.length > 0 && (
          <div className="recommendations">
            <h2 className="section-title">為您推薦</h2>
            <div className="psalm-grid">
              {recommendations.map((psalm) => psalm && (
                <div key={psalm.number} className="psalm-card" onClick={() => setSelectedPsalm(psalm)}>
                  <div className="psalm-number">詩篇 {psalm.number}</div>
                  <h3 className="psalm-title">{psalm.title}</h3>
                  <p className="psalm-theme">{psalm.theme}</p>
                  {psalm.reason && <p className="psalm-reason">{psalm.reason}</p>}
                  <div className="psalm-keywords">
                    {psalm.keywords.slice(0, 3).map(kw => (
                      <span key={kw} className="keyword">{kw}</span>
                    ))}
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(psalm.number);
                    }}
                    className={`favorite-btn ${favorites.includes(psalm.number) ? 'active' : ''}`}
                  >
                    {favorites.includes(psalm.number) ? '★' : '☆'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {favorites.length > 0 && (
          <div className="favorites-section">
            <h2 className="section-title">我的收藏</h2>
            <div className="favorites-list">
              {favorites.map(num => {
                const psalm = psalmsData.find(p => p.number === num);
                return psalm ? (
                  <div key={num} className="favorite-item" onClick={() => setSelectedPsalm(psalm)}>
                    <span className="fav-number">詩篇 {num}</span>
                    <span className="fav-title">{psalm.title}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}
      </main>

      {selectedPsalm && (
        <div className="modal-overlay" onClick={() => setSelectedPsalm(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedPsalm(null)}>✕</button>
            <div className="modal-header">
              <div className="modal-number">詩篇 {selectedPsalm.number}</div>
              <h2 className="modal-title">{selectedPsalm.title}</h2>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <span className="detail-label">主題</span>
                <span className="detail-value">{selectedPsalm.theme}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">關鍵詞</span>
                <div className="detail-keywords">
                  {selectedPsalm.keywords.map(kw => (
                    <span key={kw} className="detail-keyword">{kw}</span>
                  ))}
                </div>
              </div>
              <div className="modal-actions">
                <button 
                  onClick={() => toggleFavorite(selectedPsalm.number)}
                  className={`modal-fav-btn ${favorites.includes(selectedPsalm.number) ? 'active' : ''}`}
                >
                  {favorites.includes(selectedPsalm.number) ? '已收藏 ★' : '收藏 ☆'}
                </button>
                <a 
                  href={`https://www.bible.com/bible/46/PSA.${selectedPsalm.number}.CUNP`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="read-btn"
                >
                  閱讀全文 →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
