import React, { useState, useEffect } from 'react';
import { Gift } from 'lucide-react';

// --- storage shim so your component works without a backend ---
if (!window.storage) {
  window.storage = {
    async get(key) {
      const value = localStorage.getItem(key);
      return value ? { value } : null;
    },
    async set(key, value) {
      localStorage.setItem(key, value);
    },
  };
}
// -------------------------------------------------------------

export default function LotteryWheel() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [remainingChances, setRemainingChances] = useState(1);
  const [result, setResult] = useState('');
  const [hasLoaded, setHasLoaded] = useState(false);

  const prizes = [
    '奶茶两杯',
    '小蛋糕一份',
    '任意餐厅大餐一份',
    '随机入职红包一个'
  ];

  const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF'];

  useEffect(() => {
    loadChances();
  }, []);

  const loadChances = async () => {
    try {
      const userId = getUserId();
      const result = await window.storage.get(`lottery:${userId}`);
      if (result) {
        const data = JSON.parse(result.value);
        setRemainingChances(data.chances);
      } else {
        setRemainingChances(1);
      }
    } catch (error) {
      setRemainingChances(1);
    }
    setHasLoaded(true);
  };

  const getUserId = () => {
    let userId = localStorage.getItem('lottery_user_id');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('lottery_user_id', userId);
    }
    return userId;
  };

  const saveChances = async (chances) => {
    try {
      const userId = getUserId();
      await window.storage.set(`lottery:${userId}`, JSON.stringify({ chances }));
    } catch (error) {
      console.error('保存失败:', error);
    }
  };

  const spin = async () => {
    if (spinning || remainingChances <= 0) return;

    setSpinning(true);
    setResult('');

    const prizeIndex = Math.floor(Math.random() * 4);
    const degreesPerSection = 360 / 4;
    const targetRotation = 360 * 5 + (prizeIndex * degreesPerSection) + (degreesPerSection / 2);

    setRotation(targetRotation);

    setTimeout(async () => {
      setSpinning(false);
      const wonPrize = prizes[prizeIndex];
      setResult(wonPrize);
      const newChances = 0;
      setRemainingChances(newChances);
      await saveChances(newChances);
    }, 4000);
  };

  if (!hasLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="text-white text-2xl">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
            <Gift className="text-pink-500" size={40} />
            入职抽奖
          </h1>
          <div className="text-xl font-semibold text-purple-600 mt-4">
            剩余抽奖次数: <span className="text-3xl text-red-500">{remainingChances}</span>
          </div>
        </div>

        <div className="relative w-80 h-80 mx-auto mb-8">
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 4s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none'
            }}
          >
            {prizes.map((prize, index) => {
              const angle = (360 / 4) * index;
              const nextAngle = (360 / 4) * (index + 1);
              const startRad = (angle - 90) * (Math.PI / 180);
              const endRad = (nextAngle - 90) * (Math.PI / 180);
              
              const x1 = 100 + 100 * Math.cos(startRad);
              const y1 = 100 + 100 * Math.sin(startRad);
              const x2 = 100 + 100 * Math.cos(endRad);
              const y2 = 100 + 100 * Math.sin(endRad);

              const midAngle = (angle + nextAngle) / 2 - 90;
              const midRad = midAngle * (Math.PI / 180);
              const textX = 100 + 65 * Math.cos(midRad);
              const textY = 100 + 65 * Math.sin(midRad);

              return (
                <g key={index}>
                  <path
                    d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                    fill={colors[index]}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <text
                    x={textX}
                    y={textY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="10"
                    fontWeight="bold"
                    transform={`rotate(${angle + 36}, ${textX}, ${textY})`}
                  >
                    {prize}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="20" fill="white" stroke="#333" strokeWidth="3" />
          </svg>

          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
            <div className="w-0 h-0 border-l-8 border-r-8 border-t-[12px] border-transparent border-t-yellow-400"></div>
          </div>
        </div>

        <div className="text-center mb-6">
          <button
            onClick={spin}
            disabled={spinning || remainingChances <= 0}
            className={`px-12 py-4 text-xl font-bold rounded-full transition-all transform ${
              spinning || remainingChances <= 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 hover:scale-105 shadow-lg'
            } text-white`}
          >
            {spinning ? '抽奖中...' : remainingChances > 0 ? '开始抽奖' : '已用完次数'}
          </button>
        </div>

        {result && (
          <div className="bg-gradient-to-r from-green-400 to-blue-500 rounded-2xl p-6 mb-6 text-center">
            <p className="text-2xl font-bold text-white mb-2">🎉 恭喜您抽中 🎉</p>
            <p className="text-3xl font-bold text-yellow-300">{result}</p>
          </div>
        )}

        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-xl p-4 text-center">
          <p className="text-lg font-semibold text-gray-700">
            📸 请截图向面试官领取礼物
          </p>
        </div>
      </div>
    </div>
  );
}
