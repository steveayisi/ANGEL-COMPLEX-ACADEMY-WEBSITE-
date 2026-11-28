import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Bell, Calendar, Clock, Image as ImageIcon, User, Video, X } from "lucide-react";
import { Announcement, DatabaseService, NewsUpdate } from "../lib/database";
import { parseNewsMedia, UpdateMedia } from "../lib/newsMedia";

type NewsWithMedia = NewsUpdate & { media: UpdateMedia };

const fallbackImage =
  "https://images.pexels.com/photos/5212338/pexels-photo-5212338.jpeg?auto=compress&cs=tinysrgb&w=900";

const Updates = () => {
  const [featuredNews, setFeaturedNews] = useState<NewsUpdate | null>(null);
  const [newsUpdates, setNewsUpdates] = useState<NewsUpdate[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<NewsWithMedia | null>(null);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

  useEffect(() => {
    const fetchUpdates = async () => {
      setLoading(true);
      const [featuredResult, updatesResult, announcementsResult] = await Promise.all([
        DatabaseService.getFeaturedUpdate(),
        DatabaseService.getAllPublishedUpdates(),
        DatabaseService.getActiveAnnouncements(),
      ]);

      setFeaturedNews(featuredResult.success ? featuredResult.data ?? null : null);
      setNewsUpdates(updatesResult.success ? updatesResult.data ?? [] : []);
      setAnnouncements(announcementsResult.success ? announcementsResult.data ?? [] : []);
      setLoading(false);
    };

    void fetchUpdates();
  }, []);

  const newsWithMedia = useMemo<NewsWithMedia[]>(
    () => newsUpdates.map((news) => ({ ...news, media: parseNewsMedia(news.image_url) })),
    [newsUpdates],
  );

  const featuredWithMedia = useMemo<NewsWithMedia | null>(() => {
    if (!featuredNews) return null;
    return { ...featuredNews, media: parseNewsMedia(featuredNews.image_url) };
  }, [featuredNews]);

  const regularNews = featuredNews
    ? newsWithMedia.filter((item) => item.id !== featuredNews.id)
    : newsWithMedia;

  const openNews = (news: NewsWithMedia) => {
    setSelectedNews(news);
    setSelectedMediaIndex(0);
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "achievement": return "bg-yellow-100 text-yellow-800";
      case "academic": return "bg-blue-100 text-blue-800";
      case "sports": return "bg-green-100 text-green-800";
      case "events": return "bg-purple-100 text-purple-800";
      case "facilities": return "bg-orange-100 text-orange-800";
      case "resources": return "bg-cyan-100 text-cyan-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAnnouncementTypeColor = (type: string) => {
    switch (type) {
      case "warning": return "border-l-4 border-yellow-500 bg-yellow-50";
      case "success": return "border-l-4 border-green-500 bg-green-50";
      case "event": return "border-l-4 border-purple-500 bg-purple-50";
      default: return "border-l-4 border-blue-500 bg-blue-50";
    }
  };

  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const mediaItems = selectedNews
    ? [
        ...selectedNews.media.images.map((url) => ({ type: "image" as const, url })),
        ...selectedNews.media.videos.map((url) => ({ type: "video" as const, url })),
      ]
    : [];

  return (
    <div className="bg-slate-50">
      <section className="relative text-white py-20 md:py-28 updates-hero">
        <div className="absolute inset-0 bg-slate-950/70" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-5">School Updates & News</h1>
            <p className="text-lg md:text-xl text-slate-100 max-w-3xl">
              Stay informed about the latest happenings, achievements, and announcements from Angels Complex Academy.
            </p>
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Important Announcements</h2>
              <p className="text-lg text-slate-600">Stay up to date with important school notices.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.map((announcement) => (
                <article key={announcement.id} className={`p-6 rounded-xl shadow-sm ${getAnnouncementTypeColor(announcement.type)}`}>
                  <div className="flex items-center mb-2">
                    <Bell className="h-5 w-5 mr-2 text-gray-600" />
                    <h3 className="font-semibold text-lg text-gray-900">{announcement.title}</h3>
                  </div>
                  <p className="text-gray-700 mb-3">{announcement.message}</p>
                  {announcement.created_at && (
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span className="text-sm">{formatDate(announcement.created_at)}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {loading ? (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />
          </div>
        </section>
      ) : (
        <>
          {featuredWithMedia && (
            <section className="py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Featured News</h2>
                  <p className="text-slate-600">Highlighted update from the academy.</p>
                </div>
                <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100 grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <img src={featuredWithMedia.media.images[0] || fallbackImage} alt={featuredWithMedia.title} className="w-full h-72 lg:h-full object-cover" />
                  </div>
                  <div className="lg:col-span-5 p-8">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-4 ${getCategoryColor(featuredWithMedia.category)}`}>
                      {featuredWithMedia.category}
                    </span>
                    <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">{featuredWithMedia.title}</h3>
                    <div className="flex items-center gap-4 text-slate-600 mb-5">
                      <span className="flex items-center"><Calendar className="h-4 w-4 mr-1" />{formatDate(featuredWithMedia.date)}</span>
                      <span className="flex items-center"><User className="h-4 w-4 mr-1" />{featuredWithMedia.author}</span>
                    </div>
                    <p className="text-slate-700 mb-7 text-lg leading-relaxed">{featuredWithMedia.excerpt}</p>
                    <button onClick={() => openNews(featuredWithMedia)} className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-slate-800">
                      Read Full Story <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-10">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">Recent News & Updates</h2>
                <p className="text-slate-600">Professional updates with photo galleries and video highlights.</p>
              </div>
              {regularNews.length === 0 ? (
                <p className="text-gray-500 text-lg text-center py-12">No updates available at this time.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {regularNews.map((news) => (
                    <article key={news.id || `${news.title}-${news.date}`} className="group bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="relative">
                        <img src={news.media.images[0] || fallbackImage} alt={news.title} className="w-full h-52 object-cover" />
                        <div className="absolute top-3 right-3 flex items-center gap-2">
                          {news.media.images.length > 1 && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                              <ImageIcon className="h-3 w-3" /> {news.media.images.length}
                            </span>
                          )}
                          {news.media.videos.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                              <Video className="h-3 w-3" /> {news.media.videos.length}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(news.category)}`}>{news.category}</span>
                          <span className="flex items-center text-slate-500 text-sm"><Calendar className="h-4 w-4 mr-1" />{formatDate(news.date)}</span>
                        </div>
                        <h3 className="text-xl font-semibold text-slate-900 mb-2">{news.title}</h3>
                        <p className="text-slate-600 mb-4 line-clamp-3">{news.excerpt}</p>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center text-slate-500 text-sm"><User className="h-4 w-4 mr-1" />{news.author}</span>
                          <button onClick={() => openNews(news)} className="text-blue-700 hover:text-blue-900 font-semibold text-sm flex items-center">
                            Read More <ArrowRight className="h-4 w-4 ml-1" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {selectedNews && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">{selectedNews.title}</h2>
              <button onClick={() => setSelectedNews(null)} className="text-gray-500 hover:text-gray-700" aria-label="Close news details">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              {mediaItems[selectedMediaIndex] && (
                mediaItems[selectedMediaIndex].type === "video" ? (
                  <video src={mediaItems[selectedMediaIndex].url} controls className="w-full h-64 md:h-80 object-cover rounded-lg bg-black mb-6" />
                ) : (
                  <img src={mediaItems[selectedMediaIndex].url} alt={selectedNews.title} className="w-full h-64 md:h-80 object-cover rounded-lg mb-6" />
                )
              )}
              {mediaItems.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-4">
                  {mediaItems.map((item, index) => (
                    <button key={`${item.url}-${index}`} onClick={() => setSelectedMediaIndex(index)} className={`w-24 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2 ${index === selectedMediaIndex ? "border-blue-600" : "border-transparent"}`}>
                      {item.type === "video" ? <Video className="h-full w-full p-4 bg-slate-100" /> : <img src={item.url} alt="" className="w-full h-full object-cover" />}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-lg text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedNews.content}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Updates;
