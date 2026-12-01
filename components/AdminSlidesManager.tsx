/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import {
  saveHeroSlideAction,
  deleteHeroSlideAction,
  reorderHeroSlidesAction,
  uploadMediaAction,
  saveSiteSettingsAction,
} from '@/app/actions/admin';
import { HeroSlide } from '@/types';

interface AdminSlidesManagerProps {
  initialSlides: HeroSlide[];
  initialIntervalMs: number;
}

// WCAG Luminance and Contrast calculation helper
function getHexLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length !== 6) return 0.2; // fallback
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const a = [r, g, b].map((v) => {
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
}

function calculateContrastRatio(hex1: string, hex2: string): number {
  const l1 = getHexLuminance(hex1);
  const l2 = getHexLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function AdminSlidesManager({
  initialSlides,
  initialIntervalMs,
}: AdminSlidesManagerProps) {
  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [intervalMs, setIntervalMs] = useState<number>(initialIntervalMs);
  const [intervalSaved, setIntervalSaved] = useState<boolean>(false);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('PUBLISHED');
  const [mode, setMode] = useState<'cutout' | 'canvas' | 'fullImage'>('cutout');
  const [subjectImageUrl, setSubjectImageUrl] = useState<string | null>(null);
  const [photoSrc, setPhotoSrc] = useState<string | null>(null);
  const [fadeStart, setFadeStart] = useState<number>(50);
  const [fadeEnd, setFadeEnd] = useState<number>(66);
  const [gradStop, setGradStop] = useState<number>(52);
  const [bgAngle, setBgAngle] = useState<number>(90);
  const [photoUploadFile, setPhotoUploadFile] = useState<File | null>(null);
  const [photoUploadAlt, setPhotoUploadAlt] = useState('');
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [alt, setAlt] = useState('Akira Cozer Hero Slide');
  const [bgFrom, setBgFrom] = useState('#0a1a4a');
  const [bgTo, setBgTo] = useState('#120a35');
  const [accent, setAccent] = useState('#0a1b8c');
  const [lineColor, setLineColor] = useState('rgba(255, 255, 255, 0.45)');
  const [glowColor, setGlowColor] = useState('rgba(0, 180, 180, 0.22)');
  const [glowX, setGlowX] = useState<number>(68);
  const [glowY, setGlowY] = useState<number>(45);
  const [glowStrength, setGlowStrength] = useState<number>(0.22);
  const [headlineOverride, setHeadlineOverride] = useState('');
  const [taglineOverride, setTaglineOverride] = useState('');
  const [primaryCta, setPrimaryCta] = useState('');
  const [secondaryCta, setSecondaryCta] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');

  // Media upload state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadAlt, setUploadAlt] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  // Background image (bgImage) state
  const [bgImageUrl, setBgImageUrl] = useState<string | null>(null);
  const [bgUploadFile, setBgUploadFile] = useState<File | null>(null);
  const [bgUploadAlt, setBgUploadAlt] = useState('');
  const [isBgUploading, setIsBgUploading] = useState(false);

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Calculate contrast ratio against white text (#ffffff)
  const contrastRatioBgFrom = calculateContrastRatio('#ffffff', bgFrom.startsWith('#') ? bgFrom : '#000000');
  const contrastRatioBgTo = calculateContrastRatio('#ffffff', bgTo.startsWith('#') ? bgTo : '#000000');
  const minContrast = Math.min(contrastRatioBgFrom, contrastRatioBgTo);
  const hasContrastWarning = minContrast < 4.5;

  const startEdit = (slide?: HeroSlide) => {
    setError(null);
    setMessage(null);
    setUploadFile(null);
    setUploadAlt('');
    setBgUploadFile(null);
    setBgUploadAlt('');
    setPhotoUploadFile(null);
    setPhotoUploadAlt('');

    if (slide) {
      setEditingId(slide.id);
      setSortOrder(slide.sortOrder);
      setStatus(slide.status as 'DRAFT' | 'PUBLISHED');
      setMode(slide.mode as 'cutout' | 'canvas' | 'fullImage');
      setSubjectImageUrl(slide.subjectImageUrl || null);
      setPhotoSrc((slide as any).photoSrc || null);
      setFadeStart((slide as any).fadeStart ?? 50);
      setFadeEnd((slide as any).fadeEnd ?? 66);
      setGradStop((slide as any).gradStop ?? 52);
      setBgAngle((slide as any).bgAngle ?? 90);
      setBgImageUrl((slide as any).bgImageUrl || (slide as any).fullImageUrl || null);
      setAlt(slide.alt || 'Akira Cozer Hero Slide');
      setBgFrom(slide.bgFrom);
      setBgTo(slide.bgTo);
      setAccent(slide.accent);
      setLineColor(slide.lineColor || 'rgba(255, 255, 255, 0.45)');
      setGlowColor(slide.glowColor);
      setGlowX(slide.glowX);
      setGlowY(slide.glowY);
      setGlowStrength(slide.glowStrength);
      setHeadlineOverride(slide.headlineOverride || '');
      setTaglineOverride(slide.taglineOverride || '');
      setPrimaryCta(slide.primaryCta || '');
      setSecondaryCta(slide.secondaryCta || '');
      setStartsAt(slide.startsAt ? new Date(slide.startsAt).toISOString().slice(0, 16) : '');
      setEndsAt(slide.endsAt ? new Date(slide.endsAt).toISOString().slice(0, 16) : '');
    } else {
      setEditingId('new');
      setSortOrder(slides.length);
      setStatus('PUBLISHED');
      setMode('cutout');
      setSubjectImageUrl(null);
      setPhotoSrc(null);
      setFadeStart(50);
      setFadeEnd(66);
      setGradStop(52);
      setBgAngle(90);
      setBgImageUrl(null);
      setAlt('Akira Cozer Hero Slide');
      setBgFrom('#0a1a4a');
      setBgTo('#120a35');
      setAccent('#0a1b8c');
      setLineColor('rgba(255, 255, 255, 0.45)');
      setGlowColor('rgba(0, 180, 180, 0.22)');
      setGlowX(68);
      setGlowY(45);
      setGlowStrength(0.22);
      setHeadlineOverride('');
      setTaglineOverride('');
      setPrimaryCta('');
      setSecondaryCta('');
      setStartsAt('');
      setEndsAt('');
    }
  };

  const handleUpload = async () => {
    if (!uploadFile) return;
    if (!uploadAlt || uploadAlt.trim().length < 2) {
      setError('Alt text is required for media accessibility (min 2 chars).');
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('alt', uploadAlt.trim());

      const res = await uploadMediaAction(fd);
      if (res.success && res.media) {
        setSubjectImageUrl(res.media.url);
        setAlt(uploadAlt.trim());
        setMessage('Media uploaded and responsive WebP/AVIF generated.');
        setUploadFile(null);
        setUploadAlt('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload media file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleBgUpload = async () => {
    if (!bgUploadFile) return;
    setIsBgUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', bgUploadFile);
      fd.append(
        'alt',
        bgUploadAlt && bgUploadAlt.trim().length >= 2 ? bgUploadAlt.trim() : 'Slide background image'
      );

      const res = await uploadMediaAction(fd);
      if (res.success && res.media) {
        setBgImageUrl(res.media.url);
        setMessage('Background image uploaded and responsive WebP/AVIF generated.');
        setBgUploadFile(null);
        setBgUploadAlt('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload background image.');
    } finally {
      setIsBgUploading(false);
    }
  };

  const handlePhotoUpload = async () => {
    if (!photoUploadFile) return;
    setIsPhotoUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', photoUploadFile);
      fd.append(
        'alt',
        photoUploadAlt && photoUploadAlt.trim().length >= 2 ? photoUploadAlt.trim() : 'Slide photo layer'
      );

      const res = await uploadMediaAction(fd);
      if (res.success && res.media) {
        setPhotoSrc(res.media.url);
        setMessage('Photo layer uploaded and responsive WebP/AVIF generated.');
        setPhotoUploadFile(null);
        setPhotoUploadAlt('');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload photo file.');
    } finally {
      setIsPhotoUploading(false);
    }
  };

  const handleSaveInterval = async () => {
    setError(null);
    try {
      await saveSiteSettingsAction({
        heroIntervalMs: Number(intervalMs),
        shopEnabled: false, // will retain current in action or we can pass default
        shopComingSoonText: 'Akira Cozer store blueprints are undergoing calibration.',
      });
      setIntervalSaved(true);
      setTimeout(() => setIntervalSaved(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to save hero slideshow interval.');
    }
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (mode === 'canvas' && status === 'PUBLISHED' && (!photoSrc || !subjectImageUrl)) {
      setError('Add photo and cutout to publish');
      return;
    }

    try {
      const res = await saveHeroSlideAction({
        id: editingId === 'new' ? undefined : editingId!,
        sortOrder: Number(sortOrder),
        status,
        mode,
        subjectImageUrl: subjectImageUrl || null,
        photoSrc: photoSrc || null,
        fadeStart: mode === 'canvas' ? Number(fadeStart) : null,
        fadeEnd: mode === 'canvas' ? Number(fadeEnd) : null,
        gradStop: mode === 'canvas' ? Number(gradStop) : 100,
        bgAngle: Number(bgAngle),
        fullImageUrl: bgImageUrl || null,
        bgImageUrl: bgImageUrl || null,
        alt: alt.trim(),
        bgFrom,
        bgTo,
        accent,
        lineColor: lineColor.trim() || 'rgba(255, 255, 255, 0.45)',
        glowColor,
        glowX: Number(glowX),
        glowY: Number(glowY),
        glowStrength: Number(glowStrength),
        headlineOverride: headlineOverride.trim() || null,
        taglineOverride: taglineOverride.trim() || null,
        primaryCta: primaryCta.trim() || null,
        secondaryCta: secondaryCta.trim() || null,
        startsAt: startsAt ? new Date(startsAt).toISOString() : null,
        endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      });

      if (res.success && res.slide) {
        if (editingId === 'new') {
          setSlides([...slides, res.slide as HeroSlide]);
        } else {
          setSlides(slides.map((s) => (s.id === res.slide.id ? (res.slide as HeroSlide) : s)));
        }
        setMessage('Hero slide saved. Live changes revalidated.');
        setEditingId(null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save slide.');
    }
  };

  const handleDeleteSlide = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hero slide?')) return;
    try {
      await deleteHeroSlideAction(id);
      setSlides(slides.filter((s) => s.id !== id));
      setMessage('Slide deleted.');
    } catch (err: any) {
      setError(err?.message || 'Failed to delete slide.');
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDrop = async (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;

    const updated = [...slides];
    const [moved] = updated.splice(draggedIndex, 1);
    updated.splice(targetIndex, 0, moved);

    // Update sortOrder
    const reordered = updated.map((item, idx) => ({ ...item, sortOrder: idx }));
    setSlides(reordered);
    setDraggedIndex(null);

    try {
      await reorderHeroSlidesAction(reordered.map((s) => s.id));
      setMessage('Slides reordered and updated live.');
    } catch (err: any) {
      setError(err?.message || 'Failed to save reordered slides.');
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const updated = [...slides];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);

    const reordered = updated.map((item, idx) => ({ ...item, sortOrder: idx }));
    setSlides(reordered);

    try {
      await reorderHeroSlidesAction(reordered.map((s) => s.id));
      setMessage('Slides reordered.');
    } catch (err: any) {
      setError(err?.message || 'Failed to reorder.');
    }
  };

  return (
    <div className="space-y-8">
      {error && <div className="p-4 bg-red-950/60 border-2 border-red-500 text-red-200 text-sm font-semibold">{error}</div>}
      {message && <div className="p-4 bg-green-950/60 border-2 border-green-500 text-green-200 text-sm font-semibold">{message}</div>}

      {/* Top Controls: Slideshow Interval & Add Slide Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-[#1a1a1a] border-2 border-white/10">
        <div className="flex items-center gap-3">
          <label htmlFor="slideshow-interval" className="text-xs font-bold uppercase text-white/70">
            Slide Transition Interval:
          </label>
          <div className="flex items-center gap-2">
            <input
              id="slideshow-interval"
              type="number"
              min={1000}
              max={60000}
              step={1000}
              value={intervalMs}
              onChange={(e) => setIntervalMs(Number(e.target.value))}
              className="w-24 h-9 px-2 bg-black border border-white/20 text-white text-xs font-mono text-center outline-none focus:border-brand-red"
            />
            <span className="text-xs text-white/50">ms (Default 10000)</span>
            <button
              type="button"
              onClick={handleSaveInterval}
              className="px-3 py-2 bg-white/10 hover:bg-white hover:text-ink text-white text-xs font-bold uppercase transition-colors"
            >
              {intervalSaved ? 'Saved ✓' : 'Save Interval'}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => startEdit()}
          className="px-6 py-2.5 bg-brand-red text-white font-bold text-xs uppercase hover:bg-white hover:text-ink transition-colors self-start md:self-auto"
        >
          + Add New Slide
        </button>
      </div>

      {/* Slide Editor Modal / Section */}
      {editingId && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#1f1f1f] p-6 border-2 border-brand-red">
          {/* Edit Form */}
          <form onSubmit={handleSaveSlide} className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl text-white">
                {editingId === 'new' ? 'New Hero Slide' : 'Edit Hero Slide'}
              </h3>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-bold uppercase text-white/80">
                  <span>Status:</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                    className="bg-black/60 border border-white/20 px-2 py-1 text-xs text-white"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </label>
                {mode === 'canvas' && (!photoSrc || !subjectImageUrl) && (
                  <span className="text-xs text-yellow-400 font-semibold">
                    Add photo and cutout to publish
                  </span>
                )}
              </div>
            </div>

            {/* Mode & Order */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Display Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'cutout' | 'canvas' | 'fullImage')}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                >
                  <option value="cutout">Cutout (Floating Transparent PNG/WebP subject)</option>
                  <option value="canvas">Canvas (Gradient + Masked Photo + Cutout)</option>
                  <option value="fullImage">Full Image (Covers full canvas)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Sort Order</label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
                />
              </div>
            </div>

            {/* Canvas Mode Settings */}
            {mode === 'canvas' && (
              <div className="border border-brand-red/40 p-4 bg-brand-red/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-white">Canvas Mode Parameters</span>
                  <span className="text-[10px] text-white/60">Masked Photo + Subject Alignment</span>
                </div>

                {/* Photo Layer Upload */}
                <div className="border border-white/10 p-3 bg-black/40 space-y-2">
                  <label className="block text-xs font-bold uppercase text-white/90">Photo Layer (Inside Hero Background)</label>
                  {photoSrc ? (
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-white/70 truncate flex-1 font-mono">{photoSrc}</span>
                      <button
                        type="button"
                        onClick={() => setPhotoSrc(null)}
                        className="px-3 py-1 bg-red-950 text-red-200 border border-red-700 text-xs font-bold uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-white/50 italic">No photo layer assigned. Photo is masked from left to right.</p>
                  )}
                  <div className="pt-2 border-t border-white/10 flex gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoUploadFile(e.target.files?.[0] || null)}
                      className="text-xs text-white/70 file:mr-2 file:py-1 file:px-2 file:border-0 file:text-xs file:bg-white/10 file:text-white"
                    />
                    <button
                      type="button"
                      onClick={handlePhotoUpload}
                      disabled={isPhotoUploading || !photoUploadFile}
                      className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white text-xs font-bold uppercase disabled:opacity-50"
                    >
                      {isPhotoUploading ? 'Uploading...' : 'Upload Photo'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">Fade Start (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={fadeStart}
                      onChange={(e) => setFadeStart(Number(e.target.value))}
                      className="w-full h-9 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">Fade End (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={fadeEnd}
                      onChange={(e) => setFadeEnd(Number(e.target.value))}
                      className="w-full h-9 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">Grad Stop (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={gradStop}
                      onChange={(e) => setGradStop(Number(e.target.value))}
                      className="w-full h-9 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-white/70 mb-1">Angle (deg)</label>
                    <input
                      type="number"
                      min={0}
                      max={360}
                      value={bgAngle}
                      onChange={(e) => setBgAngle(Number(e.target.value))}
                      className="w-full h-9 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Media Upload */}
            <div className="border border-white/10 p-4 bg-black/30 space-y-3">
              <label className="block text-xs font-bold uppercase text-white/90">
                Subject Image / Media
              </label>

              {subjectImageUrl ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/70 truncate flex-1 font-mono">{subjectImageUrl}</span>
                  <button
                    type="button"
                    onClick={() => setSubjectImageUrl(null)}
                    className="px-3 py-1 bg-red-950 text-red-200 border border-red-700 text-xs font-bold uppercase"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-xs text-white/50 italic">Zero images assigned. Slide will display typography &amp; gradient glow background.</p>
              )}

              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="block text-[11px] font-bold uppercase text-white/60">Upload New Subject Image</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="text-xs text-white/70 file:mr-2 file:py-1 file:px-2 file:border-0 file:bg-white/10 file:text-white file:text-xs hover:file:bg-white/20"
                  />
                  <input
                    type="text"
                    placeholder="Mandatory Alt Text (e.g. Akira Cyber Helmet)"
                    value={uploadAlt}
                    onChange={(e) => setUploadAlt(e.target.value)}
                    className="h-8 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                </div>
                {uploadFile && (
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={handleUpload}
                    className="px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink disabled:opacity-50"
                  >
                    {isUploading ? 'Processing Sharp WebP/AVIF...' : 'Upload & Optimize'}
                  </button>
                )}
              </div>
            </div>

            {/* Accessibility Alt Text */}
            <div>
              <label className="block text-xs font-bold uppercase text-white/70 mb-1">
                Slide Alt Text (Required for accessibility)
              </label>
              <input
                type="text"
                required
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Description of slide subject for screen readers"
                className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none focus:border-brand-red"
              />
            </div>

            {/* Colors & Gradient */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Background From</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={bgFrom.startsWith('#') ? bgFrom : '#0a1a4a'}
                    onChange={(e) => setBgFrom(e.target.value)}
                    className="w-10 h-10 p-0 border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bgFrom}
                    onChange={(e) => setBgFrom(e.target.value)}
                    className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Background To</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={bgTo.startsWith('#') ? bgTo : '#120a35'}
                    onChange={(e) => setBgTo(e.target.value)}
                    className="w-10 h-10 p-0 border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={bgTo}
                    onChange={(e) => setBgTo(e.target.value)}
                    className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Accent Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={accent.startsWith('#') ? accent : '#0a1b8c'}
                    onChange={(e) => setAccent(e.target.value)}
                    className="w-10 h-10 p-0 border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                    className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Line Color (Required)</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={lineColor.startsWith('#') ? lineColor : '#ffffff'}
                    onChange={(e) => setLineColor(e.target.value)}
                    className="w-10 h-10 p-0 border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={lineColor}
                    onChange={(e) => setLineColor(e.target.value)}
                    placeholder="rgba(255,255,255,0.45)"
                    className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Optional Background Image (bgImage) under the gradient */}
            <div className="border border-white/10 p-4 bg-black/30 space-y-3">
              <label className="block text-xs font-bold uppercase text-white/90">
                Optional Background Image (bgImage under gradient)
              </label>

              {bgImageUrl ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-white/70 truncate flex-1 font-mono">{bgImageUrl}</span>
                  <button
                    type="button"
                    onClick={() => setBgImageUrl(null)}
                    className="px-3 py-1 bg-red-950 text-red-200 border border-red-700 text-xs font-bold uppercase"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-xs text-white/50 italic">Zero background image assigned. Using solid/gradient background.</p>
              )}

              <div className="pt-2 border-t border-white/10 space-y-2">
                <span className="block text-[11px] font-bold uppercase text-white/60">Upload Background Image</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={(e) => setBgUploadFile(e.target.files?.[0] || null)}
                    className="text-xs text-white/70 file:mr-2 file:py-1 file:px-2 file:border-0 file:bg-white/10 file:text-white file:text-xs hover:file:bg-white/20"
                  />
                  <input
                    type="text"
                    placeholder="Alt Text (optional for decorative background)"
                    value={bgUploadAlt}
                    onChange={(e) => setBgUploadAlt(e.target.value)}
                    className="h-8 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none focus:border-brand-red"
                  />
                </div>
                {bgUploadFile && (
                  <button
                    type="button"
                    disabled={isBgUploading}
                    onClick={handleBgUpload}
                    className="px-3 py-1 bg-white/20 text-white text-xs font-bold uppercase hover:bg-white hover:text-ink disabled:opacity-50"
                  >
                    {isBgUploading ? 'Processing...' : 'Upload Background Image'}
                  </button>
                )}
              </div>
            </div>

            {/* Glow Parameters */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Glow Color</label>
                <input
                  type="text"
                  value={glowColor}
                  onChange={(e) => setGlowColor(e.target.value)}
                  placeholder="rgba(0,180,180,0.22)"
                  className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs font-mono outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Glow X (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={glowX}
                  onChange={(e) => setGlowX(Number(e.target.value))}
                  className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Glow Y (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={glowY}
                  onChange={(e) => setGlowY(Number(e.target.value))}
                  className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Strength</label>
                <input
                  type="number"
                  step={0.01}
                  min={0}
                  max={1}
                  value={glowStrength}
                  onChange={(e) => setGlowStrength(Number(e.target.value))}
                  className="w-full h-10 px-2 bg-black/40 border border-white/20 text-white text-xs outline-none"
                />
              </div>
            </div>

            {/* Copy Overrides */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Headline Override</label>
                <input
                  type="text"
                  value={headlineOverride}
                  onChange={(e) => setHeadlineOverride(e.target.value)}
                  placeholder="Defaults to AKIRA COZER"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Tagline Override</label>
                <input
                  type="text"
                  value={taglineOverride}
                  onChange={(e) => setTaglineOverride(e.target.value)}
                  placeholder="Cosplay Artisan &amp; Prop Maker"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
            </div>

            {/* Scheduling */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Starts At (Schedule)</label>
                <input
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Ends At (Schedule)</label>
                <input
                  type="datetime-local"
                  value={endsAt}
                  onChange={(e) => setEndsAt(e.target.value)}
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
            </div>

            {/* CTAs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Primary CTA Label</label>
                <input
                  type="text"
                  value={primaryCta}
                  onChange={(e) => setPrimaryCta(e.target.value)}
                  placeholder="Defaults to SHOP"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-white/70 mb-1">Secondary CTA Label</label>
                <input
                  type="text"
                  value={secondaryCta}
                  onChange={(e) => setSecondaryCta(e.target.value)}
                  placeholder="Defaults to PLATFORMS"
                  className="w-full h-10 px-3 bg-black/40 border border-white/20 text-white text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-3">
              <button
                type="submit"
                className="px-6 py-2.5 bg-brand-red text-white text-xs font-bold uppercase hover:bg-white hover:text-ink transition-colors"
              >
                Save Hero Slide
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2.5 bg-white/10 text-white text-xs font-bold uppercase hover:bg-white/20"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Live Preview Panel with Nav Safe-Zone Overlay & Contrast Warning */}
          <div className="lg:col-span-5 flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-lg text-white">Live Canvas Preview</h4>
              {hasContrastWarning ? (
                <span className="px-2 py-1 bg-yellow-950/80 border border-yellow-500 text-yellow-300 text-[10px] font-bold uppercase">
                  ⚠️ Contrast Warning ({minContrast.toFixed(2)}:1 &lt; 4.5:1)
                </span>
              ) : (
                <span className="px-2 py-1 bg-green-950/80 border border-green-600 text-green-300 text-[10px] font-bold uppercase">
                  ✓ WCAG AA Pass ({minContrast.toFixed(2)}:1)
                </span>
              )}
            </div>

            {/* Canvas Container */}
            <div
              className="relative w-full aspect-[4/3] rounded overflow-hidden border-2 border-white/20 shadow-2xl flex flex-col justify-between p-6"
              style={{
                background:
                  mode === 'canvas'
                    ? `linear-gradient(${bgAngle}deg, ${bgFrom} 0%, ${bgTo} ${gradStop}%)`
                    : `radial-gradient(circle at ${glowX}% ${glowY}%, ${glowColor} 0%, transparent 65%), linear-gradient(${bgAngle || 135}deg, ${bgFrom} 0%, ${bgTo} 100%)`,
              }}
            >
              {/* Nav Safe-Zone Overlay */}
              <div
                className="absolute top-0 left-0 right-0 h-16 border-b-2 border-dashed border-red-500/60 bg-red-950/20 pointer-events-none flex items-center justify-center z-30"
                title="Header / Nav Safe-Zone: Elements here will be covered by Header Bar (Z1/Z3)"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-300/80 px-2 py-0.5 bg-black/60 rounded">
                  Header Safe-Zone (Z1 / Z3)
                </span>
              </div>

              {/* Photo Layer for Canvas Mode */}
              {mode === 'canvas' && photoSrc && (
                <div className="absolute inset-0 z-5 pointer-events-none flex items-end justify-end">
                  <img
                    src={photoSrc}
                    alt=""
                    className="max-h-full w-auto object-contain"
                    style={{
                      WebkitMaskImage: `linear-gradient(to right, transparent ${fadeStart}%, #000 ${fadeEnd}%)`,
                      maskImage: `linear-gradient(to right, transparent ${fadeStart}%, #000 ${fadeEnd}%)`,
                    }}
                  />
                </div>
              )}

              {/* Subject Cutout or Full Image Preview */}
              {subjectImageUrl && (
                <div
                  className={`absolute inset-0 z-10 flex items-center justify-center pointer-events-none ${
                    mode === 'cutout' ? 'p-6' : mode === 'canvas' ? 'items-end justify-end' : ''
                  }`}
                >
                  <img
                    src={subjectImageUrl}
                    alt={alt}
                    className={`max-w-full max-h-full ${
                      mode === 'cutout'
                        ? 'object-contain drop-shadow-[0_20px_35px_rgba(0,0,0,0.8)]'
                        : mode === 'canvas'
                        ? 'object-contain'
                        : 'object-cover w-full h-full'
                    }`}
                  />
                </div>
              )}

              {/* Hero Copy Preview (Z3) */}
              <div className="relative z-20 mt-16 space-y-2">
                <span className="text-[10px] font-bold tracking-widest uppercase text-white/80 drop-shadow">
                  {taglineOverride || 'COSPLAY ARTISAN & PROP MAKER'}
                </span>
                <h1 className="font-display text-2xl uppercase tracking-tight text-white drop-shadow-md">
                  {headlineOverride || 'AKIRA COZER'}
                </h1>
              </div>

              {/* CTAs Preview */}
              <div className="relative z-20 flex gap-3">
                <span
                  className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white border border-white/20 shadow"
                  style={{ backgroundColor: accent }}
                >
                  {primaryCta || 'SHOP'}
                </span>
                <span className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white bg-black/40 border border-white/20">
                  {secondaryCta || 'PLATFORMS'}
                </span>
              </div>
            </div>

            <div className="p-3 bg-black/40 border border-white/10 text-[11px] text-white/60 space-y-1">
              <div>
                <strong>Safe-Zone Guide:</strong> Top 64px simulates header navigation bar. Cutout subjects should be positioned below or layered under header controls.
              </div>
              <div>
                <strong>Contrast Ratio:</strong> {minContrast.toFixed(2)}:1 against white text. Standard WCAG 2.2 AA requires &ge; 4.5:1 for body and &ge; 3:1 for large display titles.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reorderable Slides List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-white">Configured Slides ({slides.length})</h3>
          <span className="text-xs text-white/50">Drag items or use arrows to reorder slide sequence</span>
        </div>

        {slides.length === 0 ? (
          <div className="p-12 text-center bg-[#181818] border-2 border-white/10 text-white/50 space-y-2">
            <p className="font-display text-lg text-white">0 Hero Slides Uploaded</p>
            <p className="text-xs">
              Fresh installs render zero slides. Click <strong>&quot;+ Add New Slide&quot;</strong> above to create the first live hero slide.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(index)}
                className="flex items-center justify-between p-4 bg-[#1a1a1a] border-2 border-white/10 hover:border-white/30 transition-all cursor-move group"
              >
                <div className="flex items-center gap-4">
                  {/* Reorder Handle & Order # */}
                  <div className="flex items-center gap-2">
                    <span className="cursor-grab text-white/40 group-hover:text-white text-lg">☰</span>
                    <span className="font-mono text-xs font-bold text-white/60">#{slide.sortOrder + 1}</span>
                  </div>

                  {/* Thumbnail / Swatch */}
                  <div
                    className="w-16 h-12 rounded overflow-hidden relative border border-white/20 flex items-center justify-center shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${slide.bgFrom} 0%, ${slide.bgTo} 100%)`,
                    }}
                  >
                    {slide.subjectImageUrl ? (
                      <img
                        src={slide.subjectImageUrl}
                        alt={slide.alt}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <span className="text-[9px] font-bold text-white/60 uppercase">No Img</span>
                    )}
                  </div>

                  {/* Slide Information */}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base text-white">
                        {slide.headlineOverride || 'AKIRA COZER'}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded ${
                          slide.status === 'PUBLISHED'
                            ? 'bg-green-950 text-green-300 border border-green-700/50'
                            : 'bg-yellow-950 text-yellow-300 border border-yellow-700/50'
                        }`}
                      >
                        {slide.status}
                      </span>
                      {slide.mode === 'canvas' && (!slide.photoSrc || !slide.subjectImageUrl) && (
                        <span className="text-[10px] text-yellow-400 font-semibold border border-yellow-500/40 bg-yellow-950/40 px-2 py-0.5 rounded">
                          Add photo and cutout to publish
                        </span>
                      )}
                      <span className="text-[10px] text-white/40 uppercase font-mono">
                        Mode: {slide.mode}
                      </span>
                    </div>
                    <div className="text-xs text-white/50 truncate max-w-md">
                      Alt: {slide.alt} • Accent: {slide.accent} • Line: {slide.lineColor || 'rgba(255,255,255,0.45)'}
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, 'up')}
                    className="w-8 h-8 flex items-center justify-center bg-white/5 hover:bg-white/10 disabled:opacity-20 text-white text-sm"
                    title="Move Up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    disabled={index === slides.length - 1}
                    onClick={() => handleMove(index, 'down')}
                    className="w-8 h-8 flex items-center justify-center bg-white/5 hover:bg-white/10 disabled:opacity-20 text-white text-sm"
                    title="Move Down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(slide)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white hover:text-ink text-white text-xs font-bold uppercase transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSlide(slide.id)}
                    className="px-3 py-1.5 bg-red-950/60 border border-red-800 hover:bg-red-800 text-red-200 text-xs font-bold uppercase transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
