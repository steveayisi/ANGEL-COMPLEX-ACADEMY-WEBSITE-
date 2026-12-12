import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  Clock,
  Image as ImageIcon,
  User,
  Video,
  X,
} from "lucide-react";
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
  const articleContentRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!selectedNews) return;

    articleContentRef.current?.scrollTo(0, 0);
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedNews(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedNews]);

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
  const allNews = featuredWithMedia
    ? [featuredWithMedia, ...regularNews]
    : newsWithMedia;

  const openNews = (news: NewsWithMedia) => {
    setSelectedNews(news);
    setSelectedMediaIndex(0);
  };

  const selectedNewsIndex = selectedNews
    ? allNews.findIndex((news) =>
        selectedNews.id && news.id
          ? news.id === selectedNews.id
          : news.title === selectedNews.title && news.date === selectedNews.date,
      )
    : -1;

  const navigateNews = (direction: -1 | 1) => {
    const nextNews = allNews[selectedNewsIndex + direction];
    if (nextNews) openNews(nextNews);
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
  const activeMedia = mediaItems[selectedMediaIndex];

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
                <article
                  role="button"
                  tabIndex={0}
                  aria-label={`Preview update: ${featuredWithMedia.title}`}
                  onClick={() => openNews(featuredWithMedia)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openNews(featuredWithMedia);
                    }
                  }}
                  className="grid cursor-pointer grid-cols-1 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 lg:grid-cols-12"
                >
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
                    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white">
                      Read Full Story <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </article>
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
                    <article
                      key={news.id || `${news.title}-${news.date}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Preview update: ${news.title}`}
                      onClick={() => openNews(news)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openNews(news);
                        }
                      }}
                      className="group cursor-pointer overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                    >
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
                          <span className="flex items-center text-sm font-semibold text-blue-700">
                            Read More <ArrowRight className="h-4 w-4 ml-1" />
                          </span>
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
        <div
          className="fixed inset-0 z-50 bg-white"
          role="dialog"
          aria-modal="true"
          aria-labelledby="selected-news-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedNews(null);
          }}
        >
          <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white">
            <header className="flex items-start justify-between gap-5 border-b border-slate-100 px-5 py-5 sm:px-8">
              <div className="min-w-0">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${getCategoryColor(selectedNews.category)}`}
                >
                  {selectedNews.category}
                </span>
                <h2
                  id="selected-news-title"
                  className="mt-3 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl"
                >
                  {selectedNews.title}
                </h2>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    {formatDate(selectedNews.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    {selectedNews.author}
                  </span>
                </div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-1">
                <span className="mr-1 hidden text-xs font-medium text-slate-500 sm:inline">
                  {selectedNewsIndex + 1} of {allNews.length}
                </span>
                <button
                  type="button"
                  onClick={() => navigateNews(-1)}
                  disabled={selectedNewsIndex <= 0}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Previous update"
                  title="Previous update"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateNews(1)}
                  disabled={selectedNewsIndex === allNews.length - 1}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                  aria-label="Next update"
                  title="Next update"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedNews(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  aria-label="Close news details"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </header>

            <div
              ref={articleContentRef}
              className="relative min-h-0 flex-1 overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => navigateNews(-1)}
                disabled={selectedNewsIndex <= 0}
                className="absolute inset-y-0 left-0 z-10 flex w-14 items-center justify-center rounded-r-xl bg-slate-950/20 text-white transition hover:bg-slate-950/50 disabled:cursor-not-allowed disabled:opacity-0 sm:w-20"
                aria-label="Previous update"
                title="Previous update"
              >
                <ArrowLeft className="h-7 w-7" />
              </button>
              <button
                type="button"
                onClick={() => navigateNews(1)}
                disabled={selectedNewsIndex >= allNews.length - 1}
                className="absolute inset-y-0 right-0 z-10 flex w-14 items-center justify-center rounded-l-xl bg-slate-950/20 text-white transition hover:bg-slate-950/50 disabled:cursor-not-allowed disabled:opacity-0 sm:w-20"
                aria-label="Next update"
                title="Next update"
              >
                <ArrowRight className="h-7 w-7" />
              </button>
              {activeMedia ? (
                <div className="flex min-h-64 items-center justify-center bg-slate-950 sm:min-h-96">
                  {activeMedia.type === "video" ? (
                    <video
                      src={activeMedia.url}
                      controls
                      className="max-h-[60vh] w-full"
                    />
                  ) : (
                    <img
                      src={activeMedia.url}
                      alt={selectedNews.title}
                      className="max-h-[60vh] w-full object-contain"
                    />
                  )}
                </div>
              ) : (
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 to-blue-50 text-slate-400">
                  <ImageIcon className="h-10 w-10" />
                  <span className="text-sm font-medium">No media attached</span>
                </div>
              )}

              {mediaItems.length > 1 && (
                <div className="flex gap-3 overflow-x-auto border-b border-slate-100 px-5 py-4 sm:px-8">
                  {mediaItems.map((item, index) => (
                    <button
                      key={`${item.url}-${index}`}
                      type="button"
                      onClick={() => setSelectedMediaIndex(index)}
                      className={`h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        index === selectedMediaIndex
                          ? "border-blue-600"
                          : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                      aria-label={`Show ${item.type} ${index + 1}`}
                      aria-pressed={index === selectedMediaIndex}
                    >
                      {item.type === "video" ? (
                        <span className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-600">
                          <Video className="h-6 w-6" />
                        </span>
                      ) : (
                        <img
                          src={item.url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div className="mx-auto max-w-3xl px-5 py-7 sm:px-8 sm:py-9">
                {selectedNews.excerpt && (
                  <p className="mb-5 text-lg font-medium leading-relaxed text-slate-600">
                    {selectedNews.excerpt}
                  </p>
                )}
                <p className="whitespace-pre-wrap text-base leading-8 text-slate-700">
                  {selectedNews.content}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Updates;
