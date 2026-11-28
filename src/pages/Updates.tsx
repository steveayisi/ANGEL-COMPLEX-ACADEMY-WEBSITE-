import { useEffect, useMemo, useState } from "react";
import { DatabaseService, NewsUpdate, Announcement } from "../lib/database";
import { parseNewsMedia, UpdateMedia } from "../lib/newsMedia";
import {ar,
  Calendar,
  User,Right,
  ArrowRight,
  Bell,,
  Clock,
  X,wspaper,
  Image as ImageIcon,
  Video,rk,
} from "lucide-react";

type NewsWithMedia = NewsUpdate & { media: UpdateMedia };
  const [featuredNews, setFeaturedNews] = useState<NewsUpdate | null>(null);
const Updates = () => {etNewsUpdates] = useState<NewsUpdate[]>([]);
  const [featuredNews, setFeaturedNews] = useState<NewsUpdate | null>(null);
  const [newsUpdates, setNewsUpdates] = useState<NewsUpdate[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);l);
  const [loading, setLoading] = useState(true);
  const [selectedNews, setSelectedNews] = useState<NewsWithMedia | null>(null);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  }, []);
  const fallbackImage =
    "https://images.pexels.com/photos/5212338/pexels-photo-5212338.jpeg?auto=compress&cs=tinysrgb&w=900";
    try {
  useEffect(() => {ue);
    fetchUpdates();
  }, []);st featuredResult = await DatabaseService.getFeaturedUpdate();
      if (featuredResult.success && featuredResult.data) {
  const fetchUpdates = async () => {lt.data);
    setLoading(true);
        setFeaturedNews(null);
    // Fetch featured news
    const featuredResult = await DatabaseService.getFeaturedUpdate();
    if (featuredResult.success && featuredResult.data) {PublishedUpdates();
      setFeaturedNews(featuredResult.data);esult.data) {
    }   setNewsUpdates(updatesResult.data);
      } else {
    // Fetch all published updates
    const updatesResult = await DatabaseService.getAllPublishedUpdates();
    if (updatesResult.success && updatesResult.data) {
      setNewsUpdates(updatesResult.data);atabaseService.getActiveAnnouncements();
    } if (announcementsResult.success && announcementsResult.data) {
        setAnnouncements(announcementsResult.data);
    // Fetch active announcements
    const announcementsResult = await DatabaseService.getActiveAnnouncements();
    if (announcementsResult.success && announcementsResult.data) {
      setAnnouncements(announcementsResult.data);
    } setLoading(false);
    }
    setLoading(false);
  };
  const getCategoryColor = (category: string) => {
  const newsWithMedia = useMemo<NewsWithMedia[]>(
    () =>e "achievement":
      newsUpdates.map((news) => ({-yellow-800";
        ...news,emic":
        media: parseNewsMedia(news.image_url),
      })), "sports":
    [newsUpdates],-green-100 text-green-800";
  );  case "events":
        return "bg-purple-100 text-purple-800";
  const featuredWithMedia = useMemo<NewsWithMedia | null>(() => {
    if (!featuredNews) {e-100 text-orange-800";
      return null;
    }   return "bg-gray-100 text-gray-800";
    }
    return {
      ...featuredNews,
      media: parseNewsMedia(featuredNews.image_url), {
    };itch (type) {
  }, [featuredNews]);
        return "border-l-4 border-blue-500 bg-blue-50";
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {low-500 bg-yellow-50";
      case "achievement":
        return "bg-yellow-100 text-yellow-800";green-50";
      case "academic":
        return "bg-blue-100 text-blue-800";0 bg-purple-50";
      case "sports":
        return "bg-green-100 text-green-800";-gray-50";
      case "events":
        return "bg-purple-100 text-purple-800";
      case "facilities":
        return "bg-orange-100 text-orange-800";
      case "resources":"";
        return "bg-cyan-100 text-cyan-800";
      default: Date(value).toLocaleDateString(undefined, {
        return "bg-gray-100 text-gray-800";
    } day: "numeric",
  };  year: "numeric",
    });
  const openNews = (news: NewsWithMedia) => {
    setSelectedNews(news);
    setSelectedMediaIndex(0);dNews?.id
  };? newsUpdates.filter((item) => item.id !== featuredNews.id)
    : newsUpdates;
  const getMediaItems = (media: UpdateMedia) => [
    ...media.images.map((url) => ({ type: "image" as const, url })),
    ...media.videos.map((url) => ({ type: "video" as const, url })),
  ];  <section className="relative text-white py-20 md:py-28 updates-hero">
        <div className="absolute inset-0 bg-slate-950/70"></div>
  const getAnnouncementTypeColor = (type: string) => {o px-4 sm:px-6 lg:px-8">
    switch (type) {sName="max-w-4xl mx-auto text-center">
      case "info":ssName="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs font-semibold tracking-[0.18em] uppercase text-slate-100 mb-5">
        return "border-l-4 border-blue-500 bg-blue-50";
      case "warning":
        return "border-l-4 border-yellow-500 bg-yellow-50";old tracking-tight mb-5">
      case "success":Updates & News
        return "border-l-4 border-green-500 bg-green-50";
      case "event":sName="text-lg md:text-xl text-slate-100 max-w-3xl mx-auto">
        return "border-l-4 border-purple-500 bg-purple-50";hievements, and
      default:announcements from Angels Complex Academy.
        return "border-l-4 border-gray-500 bg-gray-50";
    }       <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
  };          <div className="rounded-xl bg-white/10 backdrop-blur border border-white/20 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.14em] text-slate-200">
  return (        Featured Stories
    <div className="bg-slate-50">
      {/* Hero Section */}me="text-2xl font-bold mt-1">{featuredNews ? "1" : "0"}</p>
      <section className="relative text-white py-20 updates-hero">
        <div className="absolute inset-0 bg-slate-900/70"></div>ur border border-white/20 px-4 py-3">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-800/50 via-transparent to-blue-800/60"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6">>
              School Updates & News
            </h1>v className="rounded-xl bg-white/10 backdrop-blur border border-white/20 px-4 py-3">
            <p className="text-lg md:text-xl text-slate-100 max-w-3xl">slate-200">
              Stay informed about the latest happenings, achievements, and
              announcements from Angels Complex Academy.
            </p><p className="text-2xl font-bold mt-1">{regularNews.length}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
              <span className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                {newsWithMedia.length} Published Updates
              </span>
              <span className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                {announcements.length} Active Announcements
              </span>length > 0 && (
            </div>lassName="py-20 bg-gray-50">
          </div>lassName="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        </div>iv className="text-center mb-16">
      </section>2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                Important Announcements
      {/* Announcements Section */}
      {announcements.length > 0 && (text-slate-600">
        <section className="py-16 bg-white">nt school notices
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                Important Announcementsols-1 md:grid-cols-2 gap-6">
              </h2>uncements.map((announcement) => (
              <p className="text-lg text-slate-600">
                Stay up to date with important school notices
              </p>className={`p-6 rounded-xl shadow-sm ${getAnnouncementTypeColor(
            </div>  announcement.type,
                  )}`}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.map((announcement) => (mb-2">
                <div<Bell className="h-5 w-5 mr-2 text-gray-600" />
                  key={announcement.id}-semibold text-lg text-gray-900">
                  className={`p-6 rounded-xl shadow-sm ${getAnnouncementTypeColor(
                    announcement.type
                  )}`}v>
                > <p className="text-gray-700 mb-3">{announcement.message}</p>
                  <div className="flex items-center mb-2">ray-600">
                    <Bell className="h-5 w-5 mr-2 text-gray-600" />
                    <h3 className="font-semibold text-lg text-gray-900">reated_at)}</span>
                      {announcement.title}
                    </h3>
                  </div>
                  <p className="text-gray-700 mb-3">{announcement.message}</p>
                  <div className="flex items-center text-gray-600">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">
                      {new Date(announcement.created_at!).toLocaleDateString()}
                    </span>
                  </div>me="py-20">
                </div>me="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              ))}className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          </div>n>
        </section>News ? (
      )}<section className="py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Featured News - Only show if exists */}
      {loading ? (className="text-3xl md:text-4xl font-bold text-slate-900 text-center mb-4">
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </section>lassName="rounded-2xl overflow-hidden shadow-xl border border-slate-200 bg-white">
      ) : featuredWithMedia ? (rid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="py-16"> md:p-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white px-3 py-1 text-xs uppercase tracking-[0.1em] font-semibold">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                Featured Newsd
              </h2> </span>
              <p className="text-slate-600">Highlighted update from the academy.</p>
            </div>    className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                        featuredNews.category,
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                <div className="lg:col-span-7">
                  <imgspan>
                    src={featuredWithMedia.media.images[0] || fallbackImage}
                    alt={featuredWithMedia.title}-3xl font-bold text-slate-900 mb-4 leading-tight">
                    className="w-full h-72 lg:h-full object-cover"
                  />h3>
                </div> className="flex flex-wrap items-center text-slate-600 mb-5 gap-4">
                    <div className="flex items-center">
                <div className="lg:col-span-5 p-8">mr-1" />
                  <div className="flex items-center mb-4">e(featuredNews.date)}</span>
                    <span>
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                        featuredWithMedia.category1" />
                      )}`}n className="text-sm">{featuredNews.author}</span>
                    >/div>
                      {featuredWithMedia.category}
                    </span>ame="text-slate-700 mb-7 text-lg leading-relaxed">
                  </div>turedNews.excerpt}
                  <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 leading-tight">
                    {featuredWithMedia.title}
                  </h3>lick={() => setSelectedNews(featuredNews)}
                  <div className="flex items-center text-slate-600 mb-4 space-x-4">5 py-3 text-white font-semibold hover:bg-slate-800 transition-colors"
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />h-4 w-4 ml-2" />
                      <span className="text-sm">
                        {new Date(featuredWithMedia.date).toLocaleDateString()}
                      </span>e="lg:p-8 pt-0 lg:pt-8 px-8 pb-8">
                    </div>
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      <span className="text-sm">{featuredWithMedia.author}</span>338.jpeg?auto=compress&cs=tinysrgb&w=400"
                    </div>
                  </div>{featuredNews.title}
                  <p className="text-slate-700 mb-6 text-lg leading-relaxed">
                    {featuredWithMedia.excerpt}
                  </p>
              </div>
                  <button
                    onClick={() => openNews(featuredWithMedia)}
                    className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Read Full Story
                    <ArrowRight className="h-4 w-4" />
                  </button>-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                </div>me="text-center mb-16">
              </div>sName="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            </div>nt News & Updates
          </div>>
        </section>ssName="text-lg text-slate-600">
      ) : null}rowse school stories, milestones, and event highlights.
            </p>
      {/* Recent News */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">d-cols-3 gap-8">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Recent News & Updatesmate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            </h2>iv>
            <p className="text-slate-600"> (
              Professional updates with photo galleries and video highlights.
            </p><p className="text-gray-500 text-lg">No updates available at this time.</p>
          </div>div>
            ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>ow-lg transition-shadow"
              </div>
            ) : newsUpdates.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 text-lg">
                  No updates available at this time.tos/5212338/pexels-photo-5212338.jpeg?auto=compress&cs=tinysrgb&w=400"
                </p>}
              </div>alt={news.title}
            ) : (   className="w-full h-48 object-cover"
              newsWithMedia.map((news) => (
                <diviv className="p-6">
                  key={news.id || `${news.title}-${news.date}`}etween mb-3">
                  className="group bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                >       className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                  <div className="relative">
                    <img)}`}
                      src={news.media.images[0] || fallbackImage}
                      alt={news.title}}
                      className="w-full h-52 object-cover"
                    /><div className="flex items-center text-gray-500 text-sm">
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      {news.media.images.length > 1 && (pan>
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                          <ImageIcon className="h-3 w-3" />
                          {news.media.images.length}bold text-slate-900 mb-2 leading-snug">
                        </span>le}
                      )}>
                      {news.media.videos.length > 0 && (ne-clamp-3">{news.excerpt}</p>
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                          <Video className="h-3 w-3" /> text-slate-500 text-sm">
                          {news.media.videos.length}1" />
                        </span>news.author}</span>
                      )}div>
                    </div>ton
                  </div>onClick={() => setSelectedNews(news)}
                        className="text-blue-700 hover:text-blue-900 font-semibold text-sm inline-flex items-center"
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <spanton>
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                          news.category
                        )}`}
                      >
                        {news.category}
                      </span>
                      <div className="flex items-center text-slate-500 text-sm">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{new Date(news.date).toLocaleDateString()}</span>
                      </div>-20 bg-slate-900 text-white">
                    </div>x-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h3 className="text-xl font-semibold text-slate-900 mb-2 leading-snug">0 to-slate-900 p-8 md:p-10">
                      {news.title}rid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center">
                    </h3>
                    <p className="text-slate-600 mb-4 line-clamp-3">{news.excerpt}</p>ercase tracking-[0.12em] text-slate-300 mb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-slate-500 text-sm">
                        <User className="h-4 w-4 mr-1" />
                        <span>{news.author}</span>l font-bold mb-4">
                      </div> Important School Updates
                      <button
                        onClick={() => openNews(news)}
                        className="text-blue-700 hover:text-blue-900 font-semibold text-sm flex items-center"
                      >chool activities and decisions.
                        Read More <ArrowRight className="h-4 w-4 ml-1" />
                      </button>
                    </div>me="space-y-3">
                  </div>ssName="rounded-xl bg-white/5 border border-white/10 p-4 flex items-start gap-3">
                </div>aphone className="h-5 w-5 text-sky-300 mt-0.5" />
              ))  <p className="text-slate-200 text-sm">
            )}      Priority notices are published regularly for students, parents,
          </div>    and staff.
        </div>    </p>
      </section></div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-4 flex items-start gap-3">
      {/* Newsletter Signup */}ssName="h-5 w-5 text-amber-300 mt-0.5" />
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"> across
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Stay Updated</h2>
          <p className="text-xl mb-8 text-slate-200">
            Subscribe to our newsletter to receive the latest news and updates
            directly in your inbox.
          </p>div>
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />lassName="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <button className="bg-emerald-400 text-emerald-950 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-300 transition-colors">
              Subscribeame="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            </button>ssName="text-2xl font-bold text-slate-900">{selectedNews.title}</h2>
              <button
            {/* News Detail Modal */}ectedNews(null)}
            {selectedNews && (t-gray-500 hover:text-gray-700"
              <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedNews.title}
                    </h2>e="p-6">
                    <button.image_url && (
                      onClick={() => setSelectedNews(null)}
                      className="text-gray-500 hover:text-gray-700"
                      aria-label="Close news details"
                      title="Close" h-64 object-cover rounded-xl mb-6"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>Name="flex flex-wrap items-center gap-4 mb-6">
                <span
                  <div className="p-6"> rounded-full text-sm font-medium ${getCategoryColor(
                    {(() => {ews.category,
                      const items = getMediaItems(selectedNews.media);
                      const active = items[selectedMediaIndex] || {
                        type: "image" as const,
                        url: fallbackImage,
                      };ssName="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-1" />
                      return (ame="text-sm">{formatDate(selectedNews.date)}</span>
                        <div className="mb-6">
                          {active.type === "video" ? (-gray-600">
                            <video"h-4 w-4 mr-1" />
                              src={active.url}electedNews.author}</span>
                              controls
                              className="w-full h-64 md:h-80 object-cover rounded-lg bg-black"
                            />
                          ) : (rose max-w-none">
                            <imgxt-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                              src={active.url}
                              alt={selectedNews.title}
                              className="w-full h-64 md:h-80 object-cover rounded-lg"
                            />
                          )}
            <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200">
                          {items.length > 1 && (
                            <div className="mt-3 grid grid-cols-4 md:grid-cols-6 gap-2">
                              {items.map((item, index) => (-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                                <button
                                  key={`${item.url}-${index}`}
                                  onClick={() => setSelectedMediaIndex(index)}
                                  className={`relative overflow-hidden rounded-md border-2 ${
                                    selectedMediaIndex === index
                                      ? "border-blue-600"
                                      : "border-transparent"
                                  }`}
                                  aria-label={`Show media ${index + 1}`}
                                  title={`Show media ${index + 1}`}
                                >
                                  {item.type === "video" ? ( } from "react";
                                    <div className="h-16 bg-slate-900 text-white flex items-center justify-center">
                                      <Video className="h-5 w-5" />
                                    </div>
                                  ) : (
                                    <img
                                      src={item.url}
                                      alt={`Media ${index + 1}`}
                                      className="h-16 w-full object-cover"
                                    />
                                  )}
                                </button>
                              ))}
                            </div>
                          )}ate & { media: UpdateMedia };
                        </div>
                      );
                    })()}tFeaturedNews] = useState<NewsUpdate | null>(null);
  const [newsUpdates, setNewsUpdates] = useState<NewsUpdate[]>([]);
                    <div className="flex items-center gap-4 mb-6">]>([]);
                      <spang] = useState(true);
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                          selectedNews.categorydex] = useState(0);
                        )}`}
                      >
                        {selectedNews.category}exels-photo-5212338.jpeg?auto=compress&cs=tinysrgb&w=900";
                      </span>
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span className="text-sm">
                          {new Date(selectedNews.date).toLocaleDateString()}
                        </span> => {
                      </div>
                      <div className="flex items-center text-gray-600">
                        <User className="h-4 w-4 mr-1" />
                        <span className="text-sm">{selectedNews.author}</span>
                      </div>ss && featuredResult.data) {
                    </div>uredResult.data);
    }
                    <div className="prose max-w-none">
                      <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedNews.content}e.getAllPublishedUpdates();
                      </p>ess && updatesResult.data) {
                    </div>esResult.data);
                  </div>

                  <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200">
                    <buttonlt = await DatabaseService.getActiveAnnouncements();
                      onClick={() => { announcementsResult.data) {
                        setSelectedNews(null);a);
                        setSelectedMediaIndex(0);
                      }}
                      className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Close
                    </button>mo<NewsWithMedia[]>(
                  </div>
                </div>(news) => ({
              </div>
            )} parseNewsMedia(news.image_url),
          </div>
        </div>es],
      </section>
    </div>
  );nst featuredWithMedia = useMemo<NewsWithMedia | null>(() => {
};  if (!featuredNews) {
      return null;
export default Updates;

    return {
      ...featuredNews,
      media: parseNewsMedia(featuredNews.image_url),
    };
  }, [featuredNews]);

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "achievement":
        return "bg-yellow-100 text-yellow-800";
      case "academic":
        return "bg-blue-100 text-blue-800";
      case "sports":
        return "bg-green-100 text-green-800";
      case "events":
        return "bg-purple-100 text-purple-800";
      case "facilities":
        return "bg-orange-100 text-orange-800";
      case "resources":
        return "bg-cyan-100 text-cyan-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const openNews = (news: NewsWithMedia) => {
    setSelectedNews(news);
    setSelectedMediaIndex(0);
  };

  const getMediaItems = (media: UpdateMedia) => [
    ...media.images.map((url) => ({ type: "image" as const, url })),
    ...media.videos.map((url) => ({ type: "video" as const, url })),
  ];

  const getAnnouncementTypeColor = (type: string) => {
    switch (type) {
      case "info":
        return "border-l-4 border-blue-500 bg-blue-50";
      case "warning":
        return "border-l-4 border-yellow-500 bg-yellow-50";
      case "success":
        return "border-l-4 border-green-500 bg-green-50";
      case "event":
        return "border-l-4 border-purple-500 bg-purple-50";
      default:
        return "border-l-4 border-gray-500 bg-gray-50";
    }
  };

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative text-white py-20 updates-hero">
        <div className="absolute inset-0 bg-slate-900/70"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-800/50 via-transparent to-blue-800/60"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6">
              School Updates & News
            </h1>
            <p className="text-lg md:text-xl text-slate-100 max-w-3xl">
              Stay informed about the latest happenings, achievements, and
              announcements from Angels Complex Academy.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
              <span className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                {newsWithMedia.length} Published Updates
              </span>
              <span className="px-4 py-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                {announcements.length} Active Announcements
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
                Important Announcements
              </h2>
              <p className="text-lg text-slate-600">
                Stay up to date with important school notices
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-6 rounded-xl shadow-sm ${getAnnouncementTypeColor(
                    announcement.type
                  )}`}
                >
                  <div className="flex items-center mb-2">
                    <Bell className="h-5 w-5 mr-2 text-gray-600" />
                    <h3 className="font-semibold text-lg text-gray-900">
                      {announcement.title}
                    </h3>
                  </div>
                  <p className="text-gray-700 mb-3">{announcement.message}</p>
                  <div className="flex items-center text-gray-600">
                    <Clock className="h-4 w-4 mr-1" />
                    <span className="text-sm">
                      {new Date(announcement.created_at!).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured News - Only show if exists */}
      {loading ? (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </section>
      ) : featuredWithMedia ? (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                Featured News
              </h2>
              <p className="text-slate-600">Highlighted update from the academy.</p>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-100">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
                <div className="lg:col-span-7">
                  <img
                    src={featuredWithMedia.media.images[0] || fallbackImage}
                    alt={featuredWithMedia.title}
                    className="w-full h-72 lg:h-full object-cover"
                  />
                </div>

                <div className="lg:col-span-5 p-8">
                  <div className="flex items-center mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                        featuredWithMedia.category
                      )}`}
                    >
                      {featuredWithMedia.category}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4 leading-tight">
                    {featuredWithMedia.title}
                  </h3>
                  <div className="flex items-center text-slate-600 mb-4 space-x-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span className="text-sm">
                        {new Date(featuredWithMedia.date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      <span className="text-sm">{featuredWithMedia.author}</span>
                    </div>
                  </div>
                  <p className="text-slate-700 mb-6 text-lg leading-relaxed">
                    {featuredWithMedia.excerpt}
                  </p>

                  <button
                    onClick={() => openNews(featuredWithMedia)}
                    className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Read Full Story
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Recent News */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3">
              Recent News & Updates
            </h2>
            <p className="text-slate-600">
              Professional updates with photo galleries and video highlights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-full text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : newsUpdates.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 text-lg">
                  No updates available at this time.
                </p>
              </div>
            ) : (
              newsWithMedia.map((news) => (
                <div
                  key={news.id || `${news.title}-${news.date}`}
                  className="group bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="relative">
                    <img
                      src={news.media.images[0] || fallbackImage}
                      alt={news.title}
                      className="w-full h-52 object-cover"
                    />
                    <div className="absolute top-3 right-3 flex items-center gap-2">
                      {news.media.images.length > 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                          <ImageIcon className="h-3 w-3" />
                          {news.media.images.length}
                        </span>
                      )}
                      {news.media.videos.length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-black/70 text-white">
                          <Video className="h-3 w-3" />
                          {news.media.videos.length}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                          news.category
                        )}`}
                      >
                        {news.category}
                      </span>
                      <div className="flex items-center text-slate-500 text-sm">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{new Date(news.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-2 leading-snug">
                      {news.title}
                    </h3>
                    <p className="text-slate-600 mb-4 line-clamp-3">{news.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-slate-500 text-sm">
                        <User className="h-4 w-4 mr-1" />
                        <span>{news.author}</span>
                      </div>
                      <button
                        onClick={() => openNews(news)}
                        className="text-blue-700 hover:text-blue-900 font-semibold text-sm flex items-center"
                      >
                        Read More <ArrowRight className="h-4 w-4 ml-1" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Stay Updated</h2>
          <p className="text-xl mb-8 text-slate-200">
            Subscribe to our newsletter to receive the latest news and updates
            directly in your inbox.
          </p>
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button className="bg-emerald-400 text-emerald-950 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-300 transition-colors">
              Subscribe
            </button>

            {/* News Detail Modal */}
            {selectedNews && (
              <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedNews.title}
                    </h2>
                    <button
                      onClick={() => setSelectedNews(null)}
                      className="text-gray-500 hover:text-gray-700"
                      aria-label="Close news details"
                      title="Close"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>

                  <div className="p-6">
                    {(() => {
                      const items = getMediaItems(selectedNews.media);
                      const active = items[selectedMediaIndex] || {
                        type: "image" as const,
                        url: fallbackImage,
                      };

                      return (
                        <div className="mb-6">
                          {active.type === "video" ? (
                            <video
                              src={active.url}
                              controls
                              className="w-full h-64 md:h-80 object-cover rounded-lg bg-black"
                            />
                          ) : (
                            <img
                              src={active.url}
                              alt={selectedNews.title}
                              className="w-full h-64 md:h-80 object-cover rounded-lg"
                            />
                          )}

                          {items.length > 1 && (
                            <div className="mt-3 grid grid-cols-4 md:grid-cols-6 gap-2">
                              {items.map((item, index) => (
                                <button
                                  key={`${item.url}-${index}`}
                                  onClick={() => setSelectedMediaIndex(index)}
                                  className={`relative overflow-hidden rounded-md border-2 ${
                                    selectedMediaIndex === index
                                      ? "border-blue-600"
                                      : "border-transparent"
                                  }`}
                                  aria-label={`Show media ${index + 1}`}
                                  title={`Show media ${index + 1}`}
                                >
                                  {item.type === "video" ? (
                                    <div className="h-16 bg-slate-900 text-white flex items-center justify-center">
                                      <Video className="h-5 w-5" />
                                    </div>
                                  ) : (
                                    <img
                                      src={item.url}
                                      alt={`Media ${index + 1}`}
                                      className="h-16 w-full object-cover"
                                    />
                                  )}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="flex items-center gap-4 mb-6">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(
                          selectedNews.category
                        )}`}
                      >
                        {selectedNews.category}
                      </span>
                      <div className="flex items-center text-gray-600">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span className="text-sm">
                          {new Date(selectedNews.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <User className="h-4 w-4 mr-1" />
                        <span className="text-sm">{selectedNews.author}</span>
                      </div>
                    </div>

                    <div className="prose max-w-none">
                      <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedNews.content}
                      </p>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setSelectedNews(null);
                        setSelectedMediaIndex(0);
                      }}
                      className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Updates;
