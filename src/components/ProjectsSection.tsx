import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  ProjectApplicationInput,
  ProjectFilterCategory,
  SustainabilityProject,
} from '../types';
import {
  PROJECT_FILTER_OPTIONS,
  filterProjects,
  stepCarouselIndex,
  validateProjectApplication,
} from '../utils/platformLogic';
import { SafeImage } from './SafeImage';

interface ProjectsSectionProps {
  projects: SustainabilityProject[];
  appliedProjectIds: string[];
  user: User | null;
  onApplyProject: (
    input: ProjectApplicationInput,
    project: SustainabilityProject
  ) => Promise<{ savedToCloud: boolean }>;
  onJumpToLaunch: () => void;
}

interface ProjectCardProps {
  project: SustainabilityProject;
  hasApplied: boolean;
  onOpenApply: (project: SustainabilityProject) => void;
}

function ProjectCard({ project, hasApplied, onOpenApply }: ProjectCardProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const totalSlides = project.photos.length;
  const currentUrl = project.photos[slideIndex] || project.photos[0] || '';
  const currentCaption = project.photoCaptions?.[slideIndex] || `${project.title} 現場畫面 ${slideIndex + 1}`;

  const go = (delta: number) => {
    setSlideIndex((prev) => stepCarouselIndex(prev, delta, totalSlides));
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      data-testid={`project-card-${project.id}`}
      className="bg-white border border-[#DCE5E0] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0D9458]/45"
    >
      <div>
        {/* Photo Carousel */}
        <div className="relative aspect-[4/3] bg-[#E7F0EB] overflow-hidden group">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${project.id}-slide-${slideIndex}`}
              initial={{ opacity: 0.35, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.35 }}
              transition={{ duration: 0.2 }}
              className="w-full h-full"
            >
              <SafeImage
                src={currentUrl}
                alt={currentCaption}
                fallbackTitle={project.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </AnimatePresence>

          {/* Measured scrim with caption & slide index */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D1E16]/85 via-[#0D1E16]/35 to-transparent px-4 pt-8 pb-3 flex items-end justify-between gap-2 text-white">
            <span className="text-xs font-medium truncate">{currentCaption}</span>
            {totalSlides > 1 && (
              <span
                data-testid={`carousel-counter-${project.id}`}
                className="font-mono tabular-nums text-[11px] shrink-0 opacity-95"
              >
                {slideIndex + 1} / {totalSlides}
              </span>
            )}
          </div>

          {totalSlides > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={`上一張照片：${project.title}`}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#13261E] flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9458]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={`下一張照片：${project.title}`}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#13261E] flex items-center justify-center shadow-sm transition-transform active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9458]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                {project.photos.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`切換至第 ${idx + 1} 張照片：${project.title}`}
                    aria-current={idx === slideIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/60 hover:bg-white/90'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Content — Clean Unboxed Metadata */}
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B6359] mb-2.5">
            <span className="font-semibold text-[#0D9458]">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[180px]">{project.school}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.createdLabel}</span>
          </div>

          <h3 className="text-lg font-bold text-[#13261E] leading-snug mb-2.5">
            {project.title}
          </h3>
          <p className="text-sm text-[#4B6359] leading-relaxed mb-5">{project.summary}</p>

          <dl className="pt-4 border-t border-[#EEF3F0] space-y-2.5 text-xs">
            <div className="flex gap-2">
              <dt className="text-[#4B6359] shrink-0 font-medium">所需技能</dt>
              <dd className="text-[#13261E] font-medium flex flex-wrap gap-x-1.5 gap-y-0.5">
                {project.neededSkills.map((skill, idx) => (
                  <span key={skill} className="whitespace-nowrap">
                    {skill}
                    {idx < project.neededSkills.length - 1 && (
                      <span className="ml-1.5 text-[#9BB0A5]" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-[#4B6359] shrink-0 font-medium">所需資源</dt>
              <dd className="text-[#13261E] font-medium flex flex-wrap gap-x-1.5 gap-y-0.5">
                {project.neededResources.map((res, idx) => (
                  <span key={res} className="whitespace-nowrap">
                    {res}
                    {idx < project.neededResources.length - 1 && (
                      <span className="ml-1.5 text-[#9BB0A5]" aria-hidden="true">
                        /
                      </span>
                    )}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="px-6 py-4 bg-[#F8FAF9] border-t border-[#EEF3F0] flex items-center justify-between gap-4">
        <div className="text-xs text-[#4B6359]">
          發起人 <span className="text-[#13261E] font-medium">{project.authorName}</span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span
            data-testid={`applicant-count-${project.id}`}
            className="font-mono tabular-nums font-semibold text-[#13261E]"
          >
            {project.applicantCount}
          </span>{' '}
          人響應
        </div>

        <button
          type="button"
          onClick={() => onOpenApply(project)}
          disabled={hasApplied}
          aria-label={hasApplied ? `已報名「${project.title}」` : `我要加入「${project.title}」`}
          className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
            hasApplied
              ? 'bg-[#E2EFE8] text-[#0E5E3A] cursor-default'
              : 'bg-[#0D9458] hover:bg-[#0A7A48] text-white cursor-pointer'
          }`}
        >
          {hasApplied ? '已送出報名' : '我要加入'}
        </button>
      </div>
    </motion.article>
  );
}

export function ProjectsSection({
  projects,
  appliedProjectIds,
  user,
  onApplyProject,
  onJumpToLaunch,
}: ProjectsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectFilterCategory>('全部');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<SustainabilityProject | null>(null);

  // Application form state
  const [applicantName, setApplicantName] = useState(user?.displayName || '');
  const [schoolDepartment, setSchoolDepartment] = useState('');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [skillsOffered, setSkillsOffered] = useState('');
  const [motivation, setMotivation] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredProjects = useMemo(
    () => filterProjects(projects, selectedCategory, searchQuery),
    [projects, selectedCategory, searchQuery]
  );

  const openModal = (project: SustainabilityProject) => {
    setActiveProject(project);
    setApplicantName((prev) => prev || user?.displayName || '');
    setContactEmail((prev) => prev || user?.email || '');
    setFormErrors({});
  };

  const closeModal = () => {
    setActiveProject(null);
    setFormErrors({});
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject) return;

    const payload: ProjectApplicationInput = {
      projectId: activeProject.id,
      applicantName,
      schoolDepartment,
      contactEmail,
      skillsOffered,
      motivation,
    };

    const result = validateProjectApplication(payload);
    if (!result.valid) {
      setFormErrors(result.errors);
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    try {
      const { savedToCloud } = await onApplyProject(payload, activeProject);
      setNotice(
        savedToCloud
          ? `已送出「${activeProject.title}」的加入報名，資料已同步儲存至雲端！`
          : `已送出「${activeProject.title}」的加入報名並更新響應人數！登入 Google 可永久保存紀錄。`
      );
      setSchoolDepartment('');
      setSkillsOffered('');
      setMotivation('');
      setActiveProject(null);
    } catch {
      setFormErrors({ form: '送出報名時發生異常，請稍後再試。' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="join" className="scroll-mt-16 border-t border-[#DCE5E0] bg-[#F8FAF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-sm font-medium text-[#0D9458] mb-2">我要加入・專案一覽</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight">
              找到與你理念共鳴的循環永續團隊
            </h2>
          </div>
          <p className="text-sm text-[#4B6359]">
            目前顯示{' '}
            <span
              data-testid="filtered-project-count"
              className="font-mono tabular-nums font-semibold text-[#13261E]"
            >
              {filteredProjects.length}
            </span>{' '}
            件專案（共{' '}
            <span className="font-mono tabular-nums">{projects.length}</span> 件）
          </p>
        </div>

        {/* Category Filter & Search Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div
            role="tablist"
            aria-label="專案分類篩選"
            className="flex items-center gap-1 p-1.5 bg-[#E8EFEA] rounded-xl overflow-x-auto"
          >
            {PROJECT_FILTER_OPTIONS.map((option) => {
              const isSelected = selectedCategory === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(option)}
                  className={`relative px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected ? 'text-[#0D9458] font-semibold' : 'text-[#4B6359] hover:text-[#13261E]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="project-filter-active"
                      className="absolute inset-0 bg-white rounded-lg shadow-sm"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#4B6359] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="搜尋專案關鍵字、技能或學校"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋技能、學校或專案名稱..."
              className="w-full pl-10 pr-4 py-2.5 text-sm text-[#13261E] bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
            />
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-8 p-4 rounded-xl bg-[#ECF8F1] border border-[#B5E2CA] text-sm text-[#0E5E3A] flex items-center justify-between gap-4"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="關閉通知"
              className="p-1 text-[#0E5E3A] hover:bg-[#D5EFE1] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Project Grid */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white border border-[#DCE5E0] rounded-2xl p-12 text-center">
            <h3 className="text-lg font-bold text-[#13261E] mb-2">
              目前沒有符合條件的專案
            </h3>
            <p className="text-sm text-[#4B6359] mb-6">
              你可以切換其他永續分類、清除搜尋關鍵字，或成為第一位發起此領域企劃的學生！
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('全部');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 text-sm font-medium text-[#13261E] bg-[#EEF3F0] hover:bg-[#DCE7E1] rounded-xl cursor-pointer"
              >
                顯示全部專案
              </button>
              <button
                type="button"
                onClick={onJumpToLaunch}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] rounded-xl cursor-pointer"
              >
                我要發起計劃
              </button>
            </div>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                hasApplied={appliedProjectIds.includes(project.id)}
                onOpenApply={openModal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Join Project Modal */}
      <AnimatePresence>
        {activeProject && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13261E]/55 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-[#DCE5E0] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold text-[#0D9458] mb-1">專案夥伴報名表單</p>
                  <h3 id="join-modal-title" className="text-xl font-bold text-[#13261E]">
                    加入「{activeProject.title}」
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="關閉報名視窗"
                  className="p-2 text-[#4B6359] hover:text-[#13261E] hover:bg-[#EEF3F0] rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleApplySubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="apply-name"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    您的姓名或暱稱 *
                  </label>
                  <input
                    id="apply-name"
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="例如：陳品安"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {formErrors.applicantName && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {formErrors.applicantName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-school"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    就讀學校與系所 *
                  </label>
                  <input
                    id="apply-school"
                    type="text"
                    value={schoolDepartment}
                    onChange={(e) => setSchoolDepartment(e.target.value)}
                    placeholder="例如：國立成功大學 工業設計學系"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {formErrors.schoolDepartment && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {formErrors.schoolDepartment}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-email"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    聯絡電子信箱（僅提供給發起人聯繫）*
                  </label>
                  <input
                    id="apply-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="student@university.edu.tw"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {formErrors.contactEmail && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {formErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-skills"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    可投入專長或支援資源 *
                  </label>
                  <input
                    id="apply-skills"
                    type="text"
                    value={skillsOffered}
                    onChange={(e) => setSkillsOffered(e.target.value)}
                    placeholder="例如：熟練 Illustrator 排版、每週可投入 4 小時"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {formErrors.skillsOffered && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {formErrors.skillsOffered}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="apply-motivation"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    加入動機與想一起完成的想法 *
                  </label>
                  <textarea
                    id="apply-motivation"
                    rows={3}
                    value={motivation}
                    onChange={(e) => setMotivation(e.target.value)}
                    placeholder="簡述為什麼被這個永續專案吸引，以及期待扮演的角色..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white resize-y"
                  />
                  {formErrors.motivation && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {formErrors.motivation}
                    </p>
                  )}
                </div>

                {formErrors.form && (
                  <p className="text-xs text-[#B91C1C]" role="alert">
                    {formErrors.form}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2.5 text-sm font-medium text-[#4B6359] hover:text-[#13261E] bg-[#EEF3F0] rounded-xl cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] disabled:opacity-60 rounded-xl cursor-pointer"
                  >
                    {submitting ? '送出中...' : '確認送出報名'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
