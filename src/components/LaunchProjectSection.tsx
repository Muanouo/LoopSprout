import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Plus, Trash2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import { PHOTO_PRESETS } from '../data/seedData';
import type { ProjectCategory, ProjectCreateInput } from '../types';
import {
  LIMITS,
  PROJECT_CATEGORIES,
  parseTagList,
  validateProjectCreate,
} from '../utils/platformLogic';
import { SafeImage } from './SafeImage';

interface LaunchProjectSectionProps {
  user: User | null;
  onSignIn: () => void;
  onCreateProject: (input: ProjectCreateInput) => Promise<{ savedToCloud: boolean }>;
  onJumpToJoin: () => void;
}

const SKILL_SUGGESTIONS = [
  '視覺平面設計',
  '網頁前端開發',
  '工業打樣製作',
  '影像紀錄剪輯',
  '永續數據分析',
  '活動策展企劃',
];

export function LaunchProjectSection({
  user,
  onSignIn,
  onCreateProject,
  onJumpToJoin,
}: LaunchProjectSectionProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('環境');
  const [school, setSchool] = useState('');
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [summary, setSummary] = useState('');
  const [neededSkillsText, setNeededSkillsText] = useState('');
  const [neededResourcesText, setNeededResourcesText] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([
    PHOTO_PRESETS[0].url,
    PHOTO_PRESETS[2].url,
  ]);
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState<{
    title: string;
    savedToCloud: boolean;
  } | null>(null);

  const effectiveAuthorName = authorName || user?.displayName || '';

  const togglePresetPhoto = (url: string) => {
    setSelectedPhotos((prev) => {
      if (prev.includes(url)) {
        return prev.filter((item) => item !== url);
      }
      if (prev.length >= LIMITS.PHOTOS_MAX_ITEMS) return prev;
      return [...prev, url];
    });
  };

  const addCustomPhoto = () => {
    const trimmed = customPhotoUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/.test(trimmed)) {
      setErrors((prev) => ({ ...prev, customPhotoUrl: '請輸入以 https:// 開頭的圖片網址。' }));
      return;
    }
    if (selectedPhotos.length >= LIMITS.PHOTOS_MAX_ITEMS) {
      setErrors((prev) => ({
        ...prev,
        customPhotoUrl: `最多可加入 ${LIMITS.PHOTOS_MAX_ITEMS} 張輪播照片。`,
      }));
      return;
    }
    setErrors((prev) => {
      const next = { ...prev };
      delete next.customPhotoUrl;
      return next;
    });
    setSelectedPhotos((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setCustomPhotoUrl('');
  };

  const appendSkillSuggestion = (skill: string) => {
    const current = parseTagList(neededSkillsText, LIMITS.SKILLS_MAX_ITEMS);
    if (current.includes(skill) || current.length >= LIMITS.SKILLS_MAX_ITEMS) return;
    setNeededSkillsText(current.length > 0 ? `${current.join('、')}、${skill}` : skill);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ProjectCreateInput = {
      title,
      category,
      summary,
      school,
      neededSkillsText,
      neededResourcesText,
      photos: selectedPhotos,
      authorName: effectiveAuthorName,
    };

    const result = validateProjectCreate(payload);
    if (!result.valid) {
      setErrors(result.errors);
      setSuccessBanner(null);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const { savedToCloud } = await onCreateProject(payload);
      setSuccessBanner({ title: payload.title.trim(), savedToCloud });
      setTitle('');
      setSchool('');
      setSummary('');
      setNeededSkillsText('');
      setNeededResourcesText('');
    } catch {
      setErrors({ form: '發布專案時發生錯誤，請稍後再試或檢查登入狀態。' });
    } finally {
      setSubmitting(false);
    }
  };

  const previewSkills = parseTagList(neededSkillsText, LIMITS.SKILLS_MAX_ITEMS);
  const previewResources = parseTagList(neededResourcesText, LIMITS.RESOURCES_MAX_ITEMS);

  return (
    <section id="launch" className="scroll-mt-16 border-t border-[#DCE5E0] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-[#0D9458] mb-2">我要發起計劃</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight">
              上傳你的循環永續專案企劃
            </h2>
          </div>
          {!user && (
            <div className="text-xs sm:text-sm text-[#4B6359] flex flex-wrap items-center gap-3">
              <span>未登入張貼將儲存在本機預覽；登入即可跨裝置雲端同步。</span>
              <button
                type="button"
                onClick={onSignIn}
                className="font-semibold text-[#0D9458] hover:underline whitespace-nowrap cursor-pointer"
              >
                立即 Google 登入
              </button>
            </div>
          )}
        </div>

        {successBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="mb-8 p-5 rounded-xl bg-[#ECF8F1] border border-[#B5E2CA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-sm font-semibold text-[#0E5E3A]">
                已成功張貼專案「{successBanner.title}」！
              </p>
              <p className="text-xs text-[#2B6B4D] mt-1">
                {successBanner.savedToCloud
                  ? '已同步保存至雲端資料庫，全台大專夥伴皆可瀏覽並報名加入。'
                  : '已即時上架至下方專案一覽（本機模式）；登入 Google 帳號後即可永久雲端同步。'}
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToJoin}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              查看已上架專案
            </button>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 space-y-6">
            <div>
              <label
                htmlFor="launch-title"
                className="block text-sm font-semibold text-[#13261E] mb-2"
              >
                專案名稱 *
              </label>
              <input
                id="launch-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={LIMITS.TITLE_MAX}
                placeholder="例如：校園咖啡渣再生香氛與堆肥計畫"
                className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors"
              />
              {errors.title && (
                <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#13261E] mb-2">
                專案領域分類 *
              </span>
              <div
                role="group"
                aria-label="選擇專案分類"
                className="flex flex-wrap items-center gap-2 p-1.5 bg-[#EEF3F0] rounded-xl"
              >
                {PROJECT_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      aria-pressed={active}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#0D9458] font-semibold shadow-sm'
                          : 'text-[#4B6359] hover:text-[#13261E]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="launch-school"
                  className="block text-sm font-semibold text-[#13261E] mb-2"
                >
                  發起學校／社團 *
                </label>
                <input
                  id="launch-school"
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  maxLength={LIMITS.SCHOOL_MAX}
                  placeholder="例如：國立政治大學 永續行動社"
                  className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors"
                />
                {errors.school && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                    {errors.school}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="launch-author"
                  className="block text-sm font-semibold text-[#13261E] mb-2"
                >
                  發起人稱呼 *
                </label>
                <input
                  id="launch-author"
                  type="text"
                  value={effectiveAuthorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={LIMITS.NAME_MAX}
                  placeholder="例如：林子翔"
                  className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors"
                />
                {errors.authorName && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                    {errors.authorName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="launch-summary" className="text-sm font-semibold text-[#13261E]">
                  專案說明與永續行動目標 *
                </label>
                <span className="font-mono tabular-nums text-xs text-[#4B6359]">
                  {summary.length}/{LIMITS.SUMMARY_MAX}
                </span>
              </div>
              <textarea
                id="launch-summary"
                rows={4}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                maxLength={LIMITS.SUMMARY_MAX}
                placeholder="請說明專案欲解決的循環永續問題、預計執行方式與期待達成的成果（至少 10 字）..."
                className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors resize-y"
              />
              {errors.summary && (
                <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                  {errors.summary}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="launch-skills"
                  className="block text-sm font-semibold text-[#13261E] mb-2"
                >
                  所需夥伴技能（以逗號分隔）*
                </label>
                <input
                  id="launch-skills"
                  type="text"
                  value={neededSkillsText}
                  onChange={(e) => setNeededSkillsText(e.target.value)}
                  placeholder="例如：工業設計、社群經營、影音剪輯"
                  className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SKILL_SUGGESTIONS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => appendSkillSuggestion(skill)}
                      className="text-xs text-[#4B6359] hover:text-[#0D9458] underline-offset-2 hover:underline cursor-pointer"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
                {errors.neededSkillsText && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                    {errors.neededSkillsText}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="launch-resources"
                  className="block text-sm font-semibold text-[#13261E] mb-2"
                >
                  所需循環物資或資源 *
                </label>
                <input
                  id="launch-resources"
                  type="text"
                  value={neededResourcesText}
                  onChange={(e) => setNeededResourcesText(e.target.value)}
                  placeholder="例如：回收咖啡渣 10kg、玻璃罐、二手桌椅"
                  className="w-full px-4 py-3 text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white transition-colors"
                />
                {errors.neededResourcesText && (
                  <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">
                    {errors.neededResourcesText}
                  </p>
                )}
              </div>
            </div>

            {/* Photo carousel selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#13261E]">
                  選擇專案輪播照片（1–6 張）*
                </span>
                <span className="font-mono tabular-nums text-xs text-[#4B6359]">
                  已選 {selectedPhotos.length} / {LIMITS.PHOTOS_MAX_ITEMS}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-3">
                {PHOTO_PRESETS.map((preset) => {
                  const isPicked = selectedPhotos.includes(preset.url);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => togglePresetPhoto(preset.url)}
                      aria-label={`${isPicked ? '取消選取' : '選取'}「${preset.label}」示意照片`}
                      aria-pressed={isPicked}
                      className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        isPicked
                          ? 'border-[#0D9458] ring-2 ring-[#0D9458]/20'
                          : 'border-transparent hover:border-[#A8C4B6]'
                      }`}
                    >
                      <SafeImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                      {isPicked && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#0D9458] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  aria-label="自訂專案圖片網址"
                  value={customPhotoUrl}
                  onChange={(e) => setCustomPhotoUrl(e.target.value)}
                  placeholder="或貼上外部圖片連結（https://...）加入輪播"
                  className="flex-1 px-3.5 py-2 text-xs sm:text-sm text-[#13261E] bg-[#F8FAF9] border border-[#CEDBD4] rounded-lg focus:outline-none focus:border-[#0D9458] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={addCustomPhoto}
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#13261E] bg-[#EEF3F0] hover:bg-[#DCE7E1] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  加入圖片
                </button>
              </div>
              {errors.customPhotoUrl && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.customPhotoUrl}
                </p>
              )}
              {errors.photos && (
                <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                  {errors.photos}
                </p>
              )}
            </div>

            {errors.form && (
              <p className="text-sm text-[#B91C1C]" role="alert">
                {errors.form}
              </p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {submitting ? '正在上架專案...' : '立即張貼永續計劃'}
              </button>
            </div>
          </form>

          {/* Live Card Preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="p-6 rounded-2xl bg-[#F8FAF9] border border-[#DCE5E0]">
              <div className="flex items-center justify-between text-xs text-[#4B6359] mb-4">
                <span className="font-semibold text-[#13261E]">即時預覽：上架卡片樣式</span>
                <span className="font-mono tabular-nums">{selectedPhotos.length} 張輪播圖</span>
              </div>

              <div className="bg-white rounded-xl border border-[#DCE5E0] overflow-hidden">
                <div className="relative aspect-[4/3] bg-[#E7F0EB]">
                  <SafeImage
                    src={selectedPhotos[0] || ''}
                    alt={title || '專案預覽封面'}
                    fallbackTitle={title || '請選擇至少一張輪播照片'}
                    className="w-full h-full object-cover"
                  />
                  {selectedPhotos.length > 0 && (
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#13261E]/75 text-white font-mono tabular-nums text-xs">
                      1 / {selectedPhotos.length}
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="text-xs text-[#4B6359] flex items-center gap-2 mb-2">
                    <span className="font-semibold text-[#0D9458]">{category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{school.trim() || '發起學校／社團'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#13261E] mb-2">
                    {title.trim() || '您的循環永續專案名稱'}
                  </h3>
                  <p className="text-sm text-[#4B6359] leading-relaxed line-clamp-3 mb-4">
                    {summary.trim() ||
                      '填寫左側專案簡介後，這裡將即時呈現給全台大專青年瀏覽的專案介紹內容。'}
                  </p>

                  <div className="pt-3 border-t border-[#EEF3F0] space-y-2 text-xs">
                    <div>
                      <span className="text-[#4B6359]">所需技能：</span>
                      <span className="text-[#13261E] font-medium">
                        {previewSkills.length > 0 ? previewSkills.join(' / ') : '尚未填寫'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#4B6359]">所需資源：</span>
                      <span className="text-[#13261E] font-medium">
                        {previewResources.length > 0 ? previewResources.join(' / ') : '尚未填寫'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedPhotos.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedPhotos.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="inline-flex items-center gap-1.5 text-xs text-[#4B6359] bg-white border border-[#DCE5E0] rounded-lg px-2.5 py-1"
                    >
                      <span className="font-mono tabular-nums">圖 {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPhotos((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label={`移除第 ${idx + 1} 張照片`}
                        className="text-[#4B6359] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
