"use client"; // CRITICO: Necesario para usar hooks en Next.js

import { useState, useEffect } from 'react';

// Es mejor definir las constantes fuera para que no se recreen en cada render
const WEATHER_KEY = process.env.NEXT_PUBLIC_VITE_WEATHER_API_KEY; 
const NEWS_KEY = process.env.NEXT_PUBLIC_VITE_NEWS_API_KEY;

// Componente Skeleton para loading
const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="h-8 bg-zinc-800 rounded w-3/4 mb-4"></div>
    <div className="h-4 bg-zinc-800 rounded w-full mb-2"></div>
    <div className="h-4 bg-zinc-800 rounded w-5/6"></div>
  </div>
);

export default function Page() {
  const [activeTab, setActiveTab] = useState<'weather' | 'news'>('weather');
  const [city, setCity] = useState('Santo Domingo');
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState<any>(null);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');
  const [newsError, setNewsError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setWeatherError('');
      setNewsError('');
      
      try {
        // Fetch Weather
        const weatherRes = await fetch(
          `https://api.weatherapi.com/v1/current.json?key=${WEATHER_KEY}&q=${encodeURIComponent(city)}&lang=en`
        );
        if (!weatherRes.ok) throw new Error('City not found');
        const weatherJson = await weatherRes.json();
        setWeatherData(weatherJson);
      } catch (error) {
        setWeatherError(error instanceof Error ? error.message : 'Error loading weather');
        console.error("Error loading weather:", error);
      }

      try {
        // Fetch News
        const newsRes = await fetch(
          `https://newsdata.io/api/1/latest?apikey=${NEWS_KEY}&q=technology&language=en&size=10`
        );
        if (!newsRes.ok) throw new Error('Error loading news');
        const newsJson = await newsRes.json();
        setNews(newsJson.results || []);
      } catch (error) {
        setNewsError(error instanceof Error ? error.message : 'Error loading news');
        console.error("Error loading news:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [city]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput);
      setSearchInput('');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">Weather & News Dashboard</h1>
          <p className="text-zinc-400">Get weather and news in real time</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-zinc-800">
          <button
            onClick={() => setActiveTab('weather')}
            className={`pb-4 px-2 font-semibold transition-all ${
              activeTab === 'weather'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            🌤️ Weather
          </button>
          <button
            onClick={() => setActiveTab('news')}
            className={`pb-4 px-2 font-semibold transition-all ${
              activeTab === 'news'
                ? 'text-blue-500 border-b-2 border-blue-500'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            📰 News
          </button>
        </div>

        {/* Weather Tab */}
        {activeTab === 'weather' && (
          <section className="animate-in fade-in">
            {/* Search */}
            <form onSubmit={handleSearch} className="mb-8">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search city..."
                  className="flex-1 px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Weather Card */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 shadow-2xl">
              {weatherError ? (
                <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200">
                  ❌ {weatherError}
                </div>
              ) : loading ? (
                <SkeletonCard />
              ) : weatherData ? (
                <div>
                  <p className="text-zinc-400 text-sm font-semibold mb-4 uppercase tracking-widest">
                    {weatherData.location.name}, {weatherData.location.country}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-7xl font-black mb-2">{weatherData.current.temp_c}°</h2>
                      <p className="text-2xl text-zinc-300">{weatherData.current.condition.text}</p>
                    </div>
                    <img
                      src={'https:' + weatherData.current.condition.icon}
                      alt={weatherData.current.condition.text}
                      className="w-24 h-24"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-zinc-800">
                    <div>
                      <p className="text-zinc-500 text-xs uppercase mb-1">Feels Like</p>
                      <p className="text-xl font-semibold">{weatherData.current.feelslike_c}°</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase mb-1">Humidity</p>
                      <p className="text-xl font-semibold">{weatherData.current.humidity}%</p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase mb-1">Wind</p>
                      <p className="text-xl font-semibold">{weatherData.current.wind_kph} km/h</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        )}

        {/* News Tab */}
        {activeTab === 'news' && (
          <section className="animate-in fade-in">
            {newsError ? (
              <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200">
                ❌ {newsError}
              </div>
            ) : loading ? (
              <div className="grid gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="p-4 bg-zinc-900 rounded-lg">
                    <SkeletonCard />
                  </div>
                ))}
              </div>
            ) : news.length > 0 ? (
              <div className="grid gap-4">
                {news.map((article, index) => (
                  <a
                    key={index}
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block p-4 bg-gradient-to-r from-zinc-900 to-black border border-zinc-800 rounded-lg hover:border-blue-600 hover:shadow-lg hover:shadow-blue-900/20 transition-all"
                  >
                    <div className="flex gap-4">
                      {article.image_url ? (
                        <img
                          src={article.image_url}
                          alt={article.title}
                          className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                        />
                      ) : (
                        <div className="w-24 h-24 bg-zinc-800 rounded-lg flex-shrink-0 flex items-center justify-center">
                          📰
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-blue-400 transition-colors">
                          {article.title}
                        </h3>
                        <p className="text-zinc-400 text-sm mt-1 line-clamp-2">
                          {article.description || 'No description available'}
                        </p>
                        <div className="flex gap-2 mt-2 text-xs text-zinc-500">
                          <span>{article.source_id}</span>
                          <span>•</span>
                          <span>{new Date(article.pubDate).toLocaleDateString('en-US')}</span>
                        </div>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-center text-zinc-400">No news available</p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}