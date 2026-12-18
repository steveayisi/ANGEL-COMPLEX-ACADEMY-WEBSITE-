import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Image as ImageIcon,
  Pause,
  Play,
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
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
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
  const activeSlide = allNews[activeSlideIndex];

  useEffect(() => {
    if (allNews.length < 2 || isCarouselPaused || selectedNews) return;

    const intervalId = window.setInterval(() => {
      setActiveSlideIndex((index) => (index + 1) % allNews.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [allNews.length, isCarouselPaused, selectedNews]);

  const openNews = (news: NewsWithMedia) => {
    setSelectedNews(news);
    setSelectedMediaIndex(0);
  };

  const selectSlide = (index: number) => {
    setActiveSlideIndex((index + allNews.length) % allNews.length);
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
  const navigateMedia = (direction: -1 | 1) => {
    setSelectedMediaIndex((index) =>
      Math.max(0, Math.min(mediaItems.length - 1, index + direction)),
    );
  };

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
          <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Latest from Angels</h2>
                  <p className="text-slate-600">A quick look at what’s happening around the academy.</p>
                </div>
                {allNews.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsCarouselPaused((paused) => !paused)}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    aria-label={isCarouselPaused ? "Resume automatic updates" : "Pause automatic updates"}
                  >
                    {isCarouselPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    {isCarouselPaused ? "Play updates" : "Pause updates"}
                  </button>
                )}
              </div>

              {activeSlide ? (
                <>
                  <article className="glass-panel grid overflow-hidden rounded-3xl lg:min-h-[420px] lg:grid-cols-12">
                    <button
                      type="button"
                      onClick={() => openNews(activeSlide)}
                      aria-label={`Read full story: ${activeSlide.title}`}
                      className="group relative min-h-64 w-full overflow-hidden p-0 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-600 lg:col-span-7 lg:min-h-full"
                    >
                      <img
                        key={activeSlide.id || activeSlide.title}
                        src={activeSlide.media.images[0] || fallbackImage}
                        alt={activeSlide.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent lg:bg-gradient-to-r" />
                      {activeSlide.media.videos.length > 0 && (
                        <span className="pointer-events-none absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-black/65 px-3 py-1.5 text-sm font-medium text-white">
                          <Video className="h-4 w-4" /> Video highlight
                        </span>
                      )}
                    </button>
                    <div className="flex flex-col justify-center p-6 sm:p-9 lg:col-span-5 lg:p-10">
                      <span className={`mb-4 w-fit rounded-full px-3 py-1 text-sm font-semibold ${getCategoryColor(activeSlide.category)}`}>
                        {activeSlide.category}
                      </span>
                      <p className="mb-3 flex items-center gap-2 text-sm text-slate-500">
                        <Calendar className="h-4 w-4" /> {formatDate(activeSlide.date)}
                      </p>
                      <button
                        type="button"
                        onClick={() => openNews(activeSlide)}
                        className="mb-4 text-left text-2xl font-bold leading-tight text-slate-900 transition hover:text-blue-700 focus:outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-3xl"
                      >
                        {activeSlide.title}
                      </button>
                      <p className="mb-6 line-clamp-4 text-base leading-relaxed text-slate-600">
                        {activeSlide.excerpt}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <span className="flex items-center text-sm text-slate-500">
                          <User className="mr-2 h-4 w-4" /> {activeSlide.author}
                        </span>
                        <button
                          type="button"
                          onClick={() => openNews(activeSlide)}
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                        >
                          Read the story <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>

                  {allNews.length > 1 && (
                    <div className="mt-5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => selectSlide(activeSlideIndex - 1)}
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        aria-label="Show previous update"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <div className="flex flex-1 gap-3 overflow-x-auto py-1">
                        {allNews.map((news, index) => (
                          <button
                            key={news.id || `${news.title}-${news.date}`}
                            type="button"
                            onClick={() => selectSlide(index)}
                            aria-current={index === activeSlideIndex ? "true" : undefined}
                            aria-label={`Preview update ${index + 1}: ${news.title}`}
                            className={`group flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border p-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                              index === activeSlideIndex
                                ? "border-blue-600 bg-blue-50"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                          >
                            <img
                              src={news.media.images[0] || fallbackImage}
                              alt=""
                              className="h-14 w-16 flex-shrink-0 rounded-lg object-cover"
                            />
                            <span className="min-w-0">
                              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                                {news.category}
                              </span>
                              <span className="mt-1 block line-clamp-2 text-sm font-semibold text-slate-800">
                                {news.title}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => selectSlide(activeSlideIndex + 1)}
                        className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        aria-label="Show next update"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                  <p className="mt-3 text-center text-xs text-slate-500">
                    {activeSlideIndex + 1} of {allNews.length} updates
                  </p>
                </>
              ) : (
                <p className="glass-panel rounded-2xl py-16 text-center text-lg text-slate-500">
                  No updates available at this time.
                </p>
              )}
            </div>
          </section>
        </>
      )}

      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-sm sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="selected-news-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedNews(null);
          }}
        >
          <div className="glass-panel flex h-[96vh] max-h-[96dvh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl ring-1 ring-white/10">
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
                <button
                  type="button"
                  onClick={() => navigateNews(-1)}
                  disabled={selectedNewsIndex <= 0}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous update"
                  title="Previous update"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="mr-1 hidden text-xs font-medium text-slate-500 sm:inline">
                  {selectedNewsIndex + 1} of {allNews.length}
                </span>
                <button
                  type="button"
                  onClick={() => navigateNews(1)}
                  disabled={selectedNewsIndex >= allNews.length - 1}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next update"
                  title="Next update"
                >
                  <ChevronRight className="h-5 w-5" />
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
              className="min-h-0 flex-1 overflow-y-auto"
            >
              {activeMedia ? (
                <div className="relative flex min-h-64 items-center justify-center bg-slate-950 sm:min-h-96">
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
                  {mediaItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => navigateMedia(-1)}
                        disabled={selectedMediaIndex <= 0}
                        className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow-lg transition hover:bg-slate-950/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40 sm:left-5"
                        aria-label="Previous photo or video"
                        title="Previous photo or video"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <span className="absolute bottom-4 right-4 rounded-full bg-slate-950/70 px-3 py-1 text-sm font-medium text-white">
                        {selectedMediaIndex + 1} / {mediaItems.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigateMedia(1)}
                        disabled={selectedMediaIndex >= mediaItems.length - 1}
                        className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-slate-950/65 text-white shadow-lg transition hover:bg-slate-950/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-40 sm:right-5"
                        aria-label="Next photo or video"
                        title="Next photo or video"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    </>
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
