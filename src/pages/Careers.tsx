import React, { useState, useEffect } from "react";
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  CheckCircle,
  Upload,
  Mail,
  Phone,
  User,
  FileText,
  AlertCircle,
  Copy,
  X,
} from "lucide-react";
import { DatabaseService, type JobOpening } from "../lib/database";
import { supabase } from "../supabaseClient";
import { createSchoolEmailDraft } from "../lib/emailDrafts";
import {
  SCHOOL_EMAIL,
  SCHOOL_PHONE,
  SCHOOL_PHONE_LINK,
} from "../lib/schoolContact";

const resumeExtensions: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

const Careers = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    position: "",
    coverLetter: "",
    resume: null as File | null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [emailDraft, setEmailDraft] = useState<{
    subject: string;
    body: string;
  } | null>(null);
  const [showEmailDraft, setShowEmailDraft] = useState(false);
  const [draftCopied, setDraftCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [openPositions, setOpenPositions] = useState<JobOpening[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Fetch jobs from database on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    if (submitStatus !== "success") return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (showEmailDraft) {
          setShowEmailDraft(false);
        } else {
          setSubmitStatus("idle");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [submitStatus, showEmailDraft]);

  const fetchJobs = async () => {
    setLoadingJobs(true);
    const result = await DatabaseService.getJobOpenings();
    if (result.success && result.data) {
      setOpenPositions(result.data);
    } else {
      console.error("Failed to fetch jobs:", result.error);
    }
    setLoadingJobs(false);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) newErrors.fullName = "Full name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!formData.position) newErrors.position = "Please select a position";
    if (!formData.coverLetter.trim())
      newErrors.coverLetter = "Cover letter is required";
    if (!formData.resume) newErrors.resume = "Please upload your resume/CV";

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Phone validation
    const phoneRegex = /^(\+233|0)[0-9]{9}$/;
    if (formData.phone && !phoneRegex.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Please enter a valid Ghana phone number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const copyEmailDraft = async () => {
    if (!emailDraft) return;

    const draftText = `To: ${SCHOOL_EMAIL}\nSubject: ${emailDraft.subject}\n\n${emailDraft.body}`;
    try {
      await navigator.clipboard.writeText(draftText);
      setDraftCopied(true);
      setCopyError(null);
    } catch (error) {
      console.error("Failed to copy email draft:", error);
      setCopyError(
        "Copying is unavailable in this browser. Please copy the recipient, subject, and message manually from the fields above.",
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");
    setEmailDraft(null);
    setShowEmailDraft(false);
    setDraftCopied(false);
    setCopyError(null);

    try {
      let resumeUrl = "";

      // Upload resume to Supabase Storage if provided
      if (formData.resume) {
        const fileExt = resumeExtensions[formData.resume.type];
        if (!fileExt) {
          throw new Error("Please upload a PDF or Word document.");
        }
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `resumes/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("applications")
          .upload(filePath, formData.resume);

        if (uploadError) {
          console.error("Upload error:", uploadError);
          alert(`Failed to upload resume: ${uploadError.message}`);
          throw new Error(`Failed to upload resume: ${uploadError.message}`);
        }

        // Store the private object path; public URLs must not be generated.
        resumeUrl = filePath;
      }

      const applicationData = {
        job_id: formData.position,
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        cover_letter: formData.coverLetter,
        resume_url: resumeUrl || "No resume uploaded",
        status: "pending" as const,
      };

      const result = await DatabaseService.submitJobApplication(
        applicationData
      );

      if (result.success) {
        const position =
          openPositions.find((job) => job.id === formData.position)?.title ??
          "the selected position";
        const subject = `Career application: ${position}`;
        const body = [
          "Hello Angels Complex Academy,",
          "",
          "I submitted a career application through the website.",
          "Application reference: submitted online",
          `Name: ${formData.fullName}`,
          `Position: ${position}`,
          `Email: ${formData.email}`,
          `Phone: ${formData.phone}`,
          "",
          "My application and uploaded CV are saved on the website. I will attach my CV to this email if needed.",
        ].join("\n");
        setEmailDraft(
          { subject, body },
        );
        setSubmitStatus("success");

        setFormData({
          fullName: "",
          email: "",
          phone: "",
          position: "",
          coverLetter: "",
          resume: null,
        });
        setErrors({});
      } else {
        setSubmitStatus("error");
        console.error("Application submission error:", result.error);
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      setSubmitStatus("error");
      console.error("Unexpected error:", error);
      alert(
        `Unexpected error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({
          ...errors,
          resume: "File size must be less than 5MB",
        });
        return;
      }

      // Validate file type
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (!allowedTypes.includes(file.type)) {
        setErrors({
          ...errors,
          resume: "Please upload a PDF or Word document",
        });
        return;
      }

      setFormData({
        ...formData,
        resume: file,
      });

      if (errors.resume) {
        setErrors({
          ...errors,
          resume: "",
        });
      }
    }
  };

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative text-white py-20 careers-hero">
        <div className="absolute inset-0 bg-black opacity-60"></div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Join Our Team
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              Be part of a dedicated team shaping the future of education. We're
              looking for passionate educators and professionals to join Angels
              Complex Academy.
            </p>
          </div>
        </div>
      </section>

      {/* Why Join Us */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Work With Us?
            </h2>
            <p className="text-xl text-gray-600">
              We offer a supportive environment for professional growth
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Competitive Salary</h3>
              <p className="text-gray-600">
                Attractive compensation packages and benefits
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Professional Development
              </h3>
              <p className="text-gray-600">
                Continuous training and growth opportunities
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Supportive Team</h3>
              <p className="text-gray-600">
                Collaborative environment with experienced colleagues
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Work-Life Balance</h3>
              <p className="text-gray-600">
                Reasonable hours and vacation time
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-blue-700">
                Careers at Angels Academy
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
                Current opportunities
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-slate-600">
                Join a committed school community and help learners grow with
                confidence.
              </p>
            </div>
            {!loadingJobs && openPositions.length > 0 && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {openPositions.length}{" "}
                {openPositions.length === 1 ? "open role" : "open roles"}
              </div>
            )}
          </div>

          {loadingJobs ? (
            <div
              className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm"
              role="status"
            >
              <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700" />
              <p className="mt-4 font-medium text-slate-600">
                Loading current opportunities...
              </p>
            </div>
          ) : openPositions.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                <Briefcase className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                No current vacancies
              </h3>
              <p className="mx-auto mt-2 max-w-xl leading-relaxed text-slate-600">
                There are no advertised roles right now. Please check back for
                future opportunities or{" "}
                <a
                  className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
                  href={`mailto:${SCHOOL_EMAIL}`}
                >
                  contact the school
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="space-y-7">
              {openPositions.map((position, index) => (
                <article
                  key={position.id ?? `${position.title}-${index}`}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
                >
                  <div className="border-b border-slate-100 bg-gradient-to-r from-white to-blue-50/60 px-6 py-6 md:px-8">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 sm:flex">
                          <Briefcase className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-700">
                            Career opportunity
                          </p>
                          <h3 className="text-2xl font-bold leading-tight text-slate-950 md:text-3xl">
                            {position.title}
                          </h3>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {[
                              {
                                icon: Briefcase,
                                value: position.department,
                              },
                              { icon: Clock, value: position.type },
                              { icon: MapPin, value: position.location },
                              {
                                icon: DollarSign,
                                value: position.salary,
                              },
                            ]
                              .filter((item) => item.value.trim())
                              .map((item, itemIndex) => (
                                <span
                                  key={`${item.value}-${itemIndex}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700"
                                >
                                  <item.icon className="h-4 w-4 text-blue-700" />
                                  {item.value}
                                </span>
                              ))}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((current) => ({
                            ...current,
                            position: position.id ?? "",
                          }));
                          document
                            .getElementById("application-form")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                        aria-label={`Apply for ${position.title}`}
                      >
                        Apply for this role
                        <FileText className="ml-2 h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="px-6 py-7 md:px-8">
                    <div className="mb-7">
                      <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                        Role overview
                      </h4>
                      <p className="mt-2 max-w-4xl leading-relaxed text-slate-700">
                        {position.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-7 border-t border-slate-100 pt-6 md:grid-cols-2 md:gap-10">
                      <div>
                        <h4 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                          <CheckCircle className="h-5 w-5 text-emerald-600" />
                          What you’ll bring
                        </h4>
                        <ul className="space-y-3">
                          {position.requirements.map((requirement, itemIndex) => (
                            <li
                              key={`${requirement}-${itemIndex}`}
                              className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                              <span>{requirement}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="mb-4 flex items-center gap-2 font-bold text-slate-900">
                          <Briefcase className="h-5 w-5 text-blue-700" />
                          Key responsibilities
                        </h4>
                        <ul className="space-y-3">
                          {position.responsibilities.map(
                            (responsibility, itemIndex) => (
                              <li
                                key={`${responsibility}-${itemIndex}`}
                                className="flex items-start gap-3 text-sm leading-relaxed text-slate-700"
                              >
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                                <span>{responsibility}</span>
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Application Form */}
      <section id="application-form" className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Submit Your Application
            </h2>
            <p className="text-xl text-gray-600">
              Take the first step towards joining our team
            </p>
          </div>

          {submitStatus === "error" && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                <p className="text-red-800 font-medium">
                  Failed to submit application. Please try again.
                </p>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-lg shadow-lg p-8"
          >
            <div className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.fullName ? "border-red-500" : "border-gray-300"
                        }`}
                        placeholder="e.g. John Mensah"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.email ? "border-red-500" : "border-gray-300"
                        }`}
                        placeholder="john.mensah@example.com"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.phone ? "border-red-500" : "border-gray-300"
                        }`}
                        placeholder="+233 24 123 4567"
                      />
                    </div>
                    {errors.phone && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="position"
                      className="block text-sm font-medium text-gray-700 mb-2"
                    >
                      Position Applied For *
                    </label>
                    <select
                      id="position"
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.position ? "border-red-500" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select a position</option>
                      {openPositions.map((pos) => (
                        <option key={pos.id} value={pos.id}>
                          {pos.title}
                        </option>
                      ))}
                    </select>
                    {errors.position && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.position}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Cover Letter */}
              <div>
                <label
                  htmlFor="coverLetter"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Cover Letter / Message *
                </label>
                <textarea
                  id="coverLetter"
                  name="coverLetter"
                  value={formData.coverLetter}
                  onChange={handleInputChange}
                  rows={6}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.coverLetter ? "border-red-500" : "border-gray-300"
                  }`}
                  placeholder="Tell us why you're interested in joining our team and what makes you a great fit..."
                ></textarea>
                {errors.coverLetter && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.coverLetter}
                  </p>
                )}
              </div>

              {/* Resume Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Resume/CV *
                </label>
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center hover:border-blue-500 transition-colors ${
                    errors.resume ? "border-red-500" : "border-gray-300"
                  }`}
                >
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <label
                    htmlFor="resume"
                    className="cursor-pointer text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Click to upload
                  </label>
                  <input
                    type="file"
                    id="resume"
                    name="resume"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    PDF or Word document (max 5MB)
                  </p>
                  {formData.resume && (
                    <p className="text-sm text-green-600 mt-2 flex items-center justify-center">
                      <FileText className="h-4 w-4 mr-1" />
                      {formData.resume.name}
                    </p>
                  )}
                  {errors.resume && (
                    <p className="text-red-500 text-sm mt-2">{errors.resume}</p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-3 px-6 rounded-md font-semibold transition-colors ${
                    isSubmitting
                      ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  }`}
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Submitting Application...
                    </div>
                  ) : (
                    "Submit Application"
                  )}
                </button>
                <p className="text-sm text-gray-600 text-center mt-3">
                  By submitting this application, you agree to our privacy
                  policy and terms of service.
                </p>
              </div>
            </div>
          </form>

          {/* Contact Information */}
          <div className="mt-12 bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Questions About Employment?
            </h3>
            <p className="text-gray-700 mb-4">
              If you have any questions about our open positions or the
              application process, please don't hesitate to contact our HR
              department.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={`mailto:${SCHOOL_EMAIL}`}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <Mail className="h-5 w-5 mr-2" />
                {SCHOOL_EMAIL}
              </a>
              <a
                href={`tel:${SCHOOL_PHONE_LINK}`}
                className="flex items-center text-blue-600 hover:text-blue-700"
              >
                <Phone className="h-5 w-5 mr-2" />
                {SCHOOL_PHONE}
              </a>
            </div>
          </div>
        </div>
      </section>
      {submitStatus === "success" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="application-success-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSubmitStatus("idle");
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="mt-1 h-7 w-7 shrink-0 text-green-600" />
                <div>
                  <h2
                    id="application-success-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    Application submitted successfully
                  </h2>
                  <p className="mt-2 text-slate-600">
                    Your application has been saved for the school to review.
                    You do not need to send an email for it to be received.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmitStatus("idle")}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close confirmation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {emailDraft && (
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setSubmitStatus("idle")}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailDraft(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-800"
                >
                  <Mail className="h-5 w-5" />
                  View email draft
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {showEmailDraft && emailDraft && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="career-email-draft-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowEmailDraft(false);
            }
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="career-email-draft-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Email draft
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  This is only a draft; it has not been sent. Your online
                  application is already saved.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEmailDraft(false)}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Close email draft"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="mt-6 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-slate-700">To</dt>
                <dd className="break-all text-slate-900">{SCHOOL_EMAIL}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Subject</dt>
                <dd className="text-slate-900">{emailDraft.subject}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Message</dt>
                <dd>
                  <textarea
                    readOnly
                    rows={9}
                    value={emailDraft.body}
                    className="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-slate-50 p-3 text-slate-800"
                    aria-label="Email draft message"
                  />
                </dd>
              </div>
            </dl>

            {copyError && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {copyError}
              </p>
            )}
            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowEmailDraft(false);
                  setDraftCopied(false);
                  setCopyError(null);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back
              </button>
              <a
                href={createSchoolEmailDraft(
                  emailDraft.subject,
                  emailDraft.body,
                )}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-700 px-4 py-2.5 font-semibold text-blue-800 transition hover:bg-blue-50"
              >
                <Mail className="h-5 w-5" />
                Open email app (optional)
              </a>
              <button
                type="button"
                onClick={copyEmailDraft}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-800"
              >
                <Copy className="h-5 w-5" />
                {draftCopied ? "Draft copied" : "Copy draft"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Careers;
