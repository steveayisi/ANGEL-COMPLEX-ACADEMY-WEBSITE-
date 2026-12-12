import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { DatabaseService, NewsUpdate } from "../lib/database";
import {
  UpdateMedia,
  parseNewsMedia,
  serializeNewsMedia,
} from "../lib/newsMedia";
import {
  Newspaper,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Star,
  User,
  Mail,
  Calendar,
  X,
  Image as ImageIcon,
  Video,
} from "lucide-react";

export default function AdminUpdates() {
  const navigate = useNavigate();
  const categories: NewsUpdate["category"][] = [
    "Achievement",
    "Facilities",
    "Academic",
    "Sports",
    "Events",
    "Resources",
  ];
  const [updates, setUpdates] = useState<NewsUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<NewsUpdate | null>(null);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [media, setMedia] = useState<UpdateMedia>({ images: [], videos: [] });
  const [formData, setFormData] = useState<Partial<NewsUpdate>>({
    title: "",
    date: new Date().toISOString().split("T")[0],
    author: "",
    category: "Events",
    excerpt: "",
    content: "",
    image_url: "",
    is_featured: false,
    is_published: false,
  });

  const fallbackPreviewImage =
    "https://images.pexels.com/photos/5212338/pexels-photo-5212338.jpeg?auto=compress&cs=tinysrgb&w=800";

  const syncMediaToForm = useCallback((nextMedia: UpdateMedia) => {
    setMedia(nextMedia);
    setFormData((prev) => ({
      ...prev,
      image_url: serializeNewsMedia(nextMedia),
    }));
  }, []);

  const getCategoryColor = (category?: string) => {
    switch ((category || "").toLowerCase()) {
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
        return "bg-teal-100 text-teal-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const checkAuth = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      navigate("/admin/login");
    } else {
      setAdminName(
        user.user_metadata?.full_name || user.email?.split("@")[0] || "Admin",
      );
      setAdminEmail(user.email || "");
    }
  }, [navigate]);

  const fetchUpdates = useCallback(async () => {
    setLoading(true);
    const result = await DatabaseService.getAllUpdates();
    if (result.success && result.data) {
      setUpdates(result.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void checkAuth();
    void fetchUpdates();
  }, [checkAuth, fetchUpdates]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const handleMediaUpload = async (fileList: FileList) => {
    const files = Array.from(fileList);
    if (files.length === 0) {
      return;
    }

    const allowedTypes = new Set([
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ]);
    const invalidFile = files.find(
      (file) => !allowedTypes.has(file.type) || file.size > 50 * 1024 * 1024,
    );
    if (invalidFile) {
      alert(
        `${invalidFile.name} must be a JPEG, PNG, WebP, MP4, WebM, or MOV file no larger than 50 MB.`,
      );
      return;
    }

    try {
      setUploadingMedia(true);

      const uploadResults = await Promise.allSettled(
        files.map(async (file) => {
          const fileExt = file.name.split(".").pop() || "bin";
          const fileName = `${crypto.randomUUID()}.${fileExt}`;
          const filePath = `updates/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from("news-media")
            .upload(filePath, file);

          if (uploadError) {
            throw new Error(
              `Failed to upload ${file.name}: ${uploadError.message}`,
            );
          }

          const {
            data: { publicUrl },
          } = supabase.storage.from("news-media").getPublicUrl(filePath);

          return {
            publicUrl,
            isVideo: file.type.startsWith("video/"),
          };
        }),
      );

      const uploadedImages = uploadResults.flatMap((result) =>
        result.status === "fulfilled" && !result.value.isVideo
          ? [result.value.publicUrl]
          : [],
      );
      const uploadedVideos = uploadResults.flatMap((result) =>
        result.status === "fulfilled" && result.value.isVideo
          ? [result.value.publicUrl]
          : [],
      );
      const failedUploads = uploadResults
        .filter((result) => result.status === "rejected")
        .map((result) =>
          result.reason instanceof Error
            ? result.reason.message
            : String(result.reason),
        );

      if (uploadedImages.length > 0 || uploadedVideos.length > 0) {
        syncMediaToForm({
          images: [...media.images, ...uploadedImages],
          videos: [...media.videos, ...uploadedVideos],
        });
      }

      if (failedUploads.length > 0) {
        const uploadedCount = files.length - failedUploads.length;
        const summary =
          uploadedCount > 0
            ? `Uploaded ${uploadedCount} of ${files.length} files.`
            : `None of the ${files.length} files uploaded.`;
        alert(`${summary}\n${failedUploads.join("\n")}`);
      } else {
        alert(`${files.length} file(s) uploaded successfully!`);
      }
    } catch (error) {
      console.error("Error uploading media:", error);
      alert(
        "Failed to upload media: " +
          (error instanceof Error ? error.message : String(error)),
      );
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || uploadingMedia) {
      return;
    }

    setSaving(true);
    setSaveMessage("");

    try {
      if (editingUpdate) {
        if (!editingUpdate.id) {
          alert("Cannot edit this update because it has no ID.");
          return;
        }

        const result = await DatabaseService.updateNewsUpdate(
          editingUpdate.id,
          formData,
        );
        if (!result.success || !result.data) {
          alert("Failed to edit update: " + (result.error || "No update returned."));
          return;
        }

        setUpdates((current) =>
          current
            .map((update) =>
              update.id === result.data.id ? result.data : update,
            )
            .sort((left, right) => right.date.localeCompare(left.date)),
        );
        setSaveMessage("Update edited successfully.");
      } else {
        const result = await DatabaseService.createUpdate(formData as NewsUpdate);
        if (!result.success || !result.data) {
          alert("Failed to create update: " + (result.error || "No update returned."));
          return;
        }

        setUpdates((current) =>
          [...current, result.data].sort((left, right) =>
            right.date.localeCompare(left.date),
          ),
        );
        setSaveMessage("Update created successfully.");
      }

      setShowForm(false);
      setEditingUpdate(null);
      resetForm();
    } catch (error) {
      console.error("Error saving update:", error);
      alert(
        "Failed to save update: " +
          (error instanceof Error ? error.message : "Unexpected error."),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (update: NewsUpdate) => {
    setEditingUpdate(update);
    setFormData(update);
    setMedia(parseNewsMedia(update.image_url));
    setShowForm(true);
  };

  const removeMediaItem = (type: "images" | "videos", index: number) => {
    const nextMedia: UpdateMedia = {
      images: [...media.images],
      videos: [...media.videos],
    };

    nextMedia[type].splice(index, 1);
    syncMediaToForm(nextMedia);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this update?")) {
      const result = await DatabaseService.deleteUpdate(id);
      if (result.success) {
        alert("Update deleted successfully!");
        fetchUpdates();
      } else {
        alert("Failed to delete update: " + result.error);
      }
    }
  };

  const handleTogglePublish = async (update: NewsUpdate) => {
    if (!update.id) {
      return;
    }

    const result = await DatabaseService.updateNewsUpdate(update.id, {
      is_published: !update.is_published,
    });

    if (result.success) {
      alert(
        `Update ${update.is_published ? "unpublished" : "published"} successfully!`,
      );
      fetchUpdates();
    } else {
      alert("Failed to update publish status: " + result.error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      date: new Date().toISOString().split("T")[0],
      author: "",
      category: "Events",
      excerpt: "",
      content: "",
      image_url: "",
      is_featured: false,
      is_published: false,
    });
    setMedia({ images: [], videos: [] });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <Newspaper className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">
                News & Updates Management
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="text-sm font-semibold text-gray-900">
                    {adminName}
                  </span>
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <Mail className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-gray-500">{adminEmail}</span>
                </div>
              </div>
              <button
                onClick={() => navigate("/admin/announcements")}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Manage Announcements
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => navigate("/admin/staff")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Staff
            </button>
            <button
              onClick={() => navigate("/admin/jobs")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Job Openings
            </button>
            <button
              onClick={() => navigate("/admin/applications")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Job Applications
            </button>
            <button
              onClick={() => navigate("/admin/admissions")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Admissions
            </button>
            <button className="py-4 px-1 border-b-2 border-blue-600 text-blue-600 font-medium">
              News & Updates
            </button>
            <button
              onClick={() => navigate("/admin/contact-messages")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Contact Messages
            </button>
            <button
              onClick={() => navigate("/admin/staff")}
              className="py-4 px-1 border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            >
              Staff Management
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!showForm ? (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                All Updates
              </h2>
              <button
                onClick={() => {
                  setShowForm(true);
                  setEditingUpdate(null);
                  setSaveMessage("");
                  resetForm();
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-5 w-5" />
                <span>Add New Update</span>
              </button>
            </div>

            {saveMessage && (
              <p
                className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                role="status"
              >
                {saveMessage}
              </p>
            )}

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Author
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {updates.map((update) => (
                      <tr key={update.id}>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {update.is_featured && (
                              <Star
                                className="h-4 w-4 text-yellow-500 mr-2"
                                fill="currentColor"
                              />
                            )}
                            <span className="text-sm font-medium text-gray-900">
                              {update.title}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {update.date}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                            {update.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {update.author}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            {update.is_published ? (
                              <span className="flex items-center space-x-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                <Eye className="h-3 w-3" />
                                <span>Published</span>
                              </span>
                            ) : (
                              <span className="flex items-center space-x-1 px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                                <EyeOff className="h-3 w-3" />
                                <span>Draft</span>
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm space-x-2">
                          <button
                            onClick={() => handleTogglePublish(update)}
                            className={
                              update.is_published
                                ? "text-gray-600 hover:text-gray-800"
                                : "text-green-600 hover:text-green-800"
                            }
                            aria-label={`${update.is_published ? "Unpublish" : "Publish"} ${update.title}`}
                            title={
                              update.is_published
                                ? "Unpublish update"
                                : "Publish update"
                            }
                          >
                            {update.is_published ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setSaveMessage("");
                              handleEdit(update);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                            aria-label={`Edit ${update.title}`}
                            title="Edit update"
                          >
                            <Edit className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(update.id!)}
                            className="text-red-600 hover:text-red-800"
                            aria-label={`Delete ${update.title}`}
                            title="Delete update"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {editingUpdate ? "Edit Update" : "Add New Update"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    className="block text-sm font-medium text-gray-700 mb-2"
                    htmlFor="news-title"
                  >
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    id="news-title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. School wins regional award"
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-medium text-gray-700 mb-2"
                    htmlFor="news-date"
                  >
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    id="news-date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-medium text-gray-700 mb-2"
                    htmlFor="news-author"
                  >
                    Author *
                  </label>
                  <input
                    type="text"
                    required
                    id="news-author"
                    value={formData.author}
                    onChange={(e) =>
                      setFormData({ ...formData, author: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. School Administration"
                  />
                </div>

                <div>
                  <label
                    className="block text-sm font-medium text-gray-700 mb-2"
                    htmlFor="news-category"
                  >
                    Category *
                  </label>
                  <select
                    required
                    id="news-category"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as NewsUpdate["category"],
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 mb-2"
                  htmlFor="news-excerpt"
                >
                  Excerpt *
                </label>
                <textarea
                  required
                  rows={3}
                  id="news-excerpt"
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Brief summary..."
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 mb-2"
                  htmlFor="news-content"
                >
                  Content *
                </label>
                <textarea
                  required
                  rows={10}
                  id="news-content"
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Full article content..."
                />
              </div>

              <div>
                <label
                  className="block text-sm font-medium text-gray-700 mb-2"
                  htmlFor="news-media"
                >
                  Update Media
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,.mov"
                  id="news-media"
                  disabled={uploadingMedia}
                  onChange={(e) => {
                    if (e.target.files) {
                      void handleMediaUpload(e.target.files);
                    }
                    e.target.value = "";
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Upload images or videos (MP4/WebM/MOV), up to 50 MB each.
                </p>
                {uploadingMedia && (
                  <div className="mt-2 flex items-center text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    <p className="text-sm">Uploading media...</p>
                  </div>
                )}
                {(media.images.length > 0 || media.videos.length > 0) && (
                  <div className="mt-4 space-y-4">
                    {media.images.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2 inline-flex items-center gap-2">
                          <ImageIcon className="h-4 w-4" />
                          Images ({media.images.length})
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {media.images.map((url, index) => (
                            <div
                              key={`${url}-${index}`}
                              className="relative rounded-lg overflow-hidden border border-gray-200"
                            >
                              <img
                                src={url}
                                alt={`Uploaded image ${index + 1}`}
                                className="h-24 w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removeMediaItem("images", index)}
                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                                aria-label={`Remove image ${index + 1}`}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {media.videos.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2 inline-flex items-center gap-2">
                          <Video className="h-4 w-4" />
                          Videos ({media.videos.length})
                        </p>
                        <div className="space-y-3">
                          {media.videos.map((url, index) => (
                            <div
                              key={`${url}-${index}`}
                              className="relative rounded-lg border border-gray-200 p-2"
                            >
                              <video
                                src={url}
                                controls
                                className="w-full max-h-56 rounded-md bg-black"
                              />
                              <button
                                type="button"
                                onClick={() => removeMediaItem("videos", index)}
                                className="absolute top-3 right-3 bg-black/60 text-white rounded-full p-1 hover:bg-black/80"
                                aria-label={`Remove video ${index + 1}`}
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {formData.image_url && !uploadingMedia && (
                  <p className="text-xs text-green-600 mt-2">
                    ✓ Media uploaded to server
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        is_featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Featured Update</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.is_published}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        is_published: e.target.checked,
                      })
                    }
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Publish Now</span>
                </label>
              </div>

              <section className="rounded-2xl border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Eye className="h-5 w-5 text-blue-600" />
                    Live Preview
                  </h3>
                  <span className="text-xs text-gray-500">
                    Reflects your current form inputs
                  </span>
                </div>

                <article className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                  <div className="relative">
                    {formData.is_featured && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-yellow-400 text-yellow-900 shadow-sm">
                        <Star className="h-3.5 w-3.5" fill="currentColor" />
                        Featured
                      </span>
                    )}
                    <img
                      src={media.images[0] || fallbackPreviewImage}
                      alt={formData.title || "Update preview"}
                      className="w-full h-56 md:h-64 object-cover"
                    />
                  </div>

                  <div className="p-5 md:p-6">
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                          formData.category,
                        )}`}
                      >
                        {formData.category || "Category"}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          formData.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {formData.is_published ? "Published" : "Draft"}
                      </span>
                    </div>

                    <h4 className="text-2xl font-bold text-gray-900 leading-tight mb-3">
                      {formData.title?.trim() ||
                        "Your update title will appear here"}
                    </h4>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        {formData.date
                          ? new Date(formData.date).toLocaleDateString()
                          : "Select a date"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-4 w-4" />
                        {formData.author?.trim() || "Author name"}
                      </span>
                    </div>

                    <p className="text-gray-700 text-base leading-relaxed mb-4">
                      {formData.excerpt?.trim() ||
                        "A short excerpt helps readers quickly understand your update before opening the full story."}
                    </p>

                    <div className="pt-4 border-t border-gray-100">
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                        {(
                          formData.content?.trim() ||
                          "Your full update content preview appears here as you type."
                        ).slice(0, 280)}
                        {(formData.content?.trim()?.length || 0) > 280
                          ? "..."
                          : ""}
                      </p>

                      {(media.images.length > 1 || media.videos.length > 0) && (
                        <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                          {media.images.length > 1 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                                More Photos
                              </p>
                              <div className="grid grid-cols-3 gap-2">
                                {media.images.slice(1, 4).map((url, index) => (
                                  <img
                                    key={`${url}-${index}`}
                                    src={url}
                                    alt={`Preview gallery ${index + 2}`}
                                    className="h-16 w-full object-cover rounded-md"
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {media.videos.length > 0 && (
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                                Video
                              </p>
                              <video
                                src={media.videos[0]}
                                controls
                                className="w-full max-h-56 rounded-md bg-black"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </section>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={saving || uploadingMedia}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingUpdate
                      ? "Update"
                      : "Create"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setShowForm(false);
                    setEditingUpdate(null);
                    resetForm();
                  }}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
