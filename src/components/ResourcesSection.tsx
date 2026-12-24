import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CircularResource,
  ResourceClaimInput,
  ResourceCondition,
  ResourceCreateInput,
  ResourceFilterType,
  ResourceListingType,
} from '../types';
import {
  RESOURCE_FILTER_OPTIONS,
  filterResources,
  validateResourceClaim,
  validateResourceCreate,
} from '../utils/platformLogic';

interface ResourcesSectionProps {
  resources: CircularResource[];
  claimedResourceIds: string[];
  user: User | null;
  onCreateResource: (input: ResourceCreateInput) => Promise<{ savedToCloud: boolean }>;
  onClaimResource: (
    input: ResourceClaimInput,
    resource: CircularResource
  ) => Promise<{ savedToCloud: boolean }>;
}

export function ResourcesSection({
  resources,
  claimedResourceIds,
  user,
  onCreateResource,
  onClaimResource,
}: ResourcesSectionProps) {
  const [listingFilter, setListingFilter] = useState<ResourceFilterType>('全部');
  const [conditionFilter, setConditionFilter] = useState<'全部' | ResourceCondition>('全部');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [claimTarget, setClaimTarget] = useState<CircularResource | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create resource state
  const [name, setName] = useState('');
  const [listingType, setListingType] = useState<ResourceListingType>('資源招領');
  const [condition, setCondition] = useState<ResourceCondition>('免費');
  const [priceNote, setPriceNote] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);

  // Claim modal state
  const [claimerName, setClaimerName] = useState(user?.displayName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [claimMessage, setClaimMessage] = useState('');
  const [claimErrors, setClaimErrors] = useState<Record<string, string>>({});
  const [claiming, setClaiming] = useState(false);

  const filtered = useMemo(
    () => filterResources(resources, listingFilter, conditionFilter),
    [resources, listingFilter, conditionFilter]
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ResourceCreateInput = {
      name,
      listingType,
      condition,
      priceNote: condition === '免費' ? '免費結緣' : priceNote,
      quantity,
      location,
      description,
      authorName: authorName || user?.displayName || '',
    };

    const result = validateResourceCreate(payload);
    if (!result.valid) {
      setCreateErrors(result.errors);
      return;
    }

    setCreating(true);
    setCreateErrors({});
    try {
      const { savedToCloud } = await onCreateResource(payload);
      setNotice(
        savedToCloud
          ? `已刊登「${payload.name}」（${payload.listingType}），並同步保存至雲端！`
          : `已刊登「${payload.name}」（${payload.listingType}）至循環專區！`
      );
      setName('');
      setPriceNote('');
      setQuantity('');
      setLocation('');
      setDescription('');
      setShowCreateForm(false);
    } catch {
      setCreateErrors({ form: '刊登資源時發生問題，請稍後再試。' });
    } finally {
      setCreating(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimTarget) return;

    const payload: ResourceClaimInput = {
      resourceId: claimTarget.id,
      claimerName: claimerName || user?.displayName || '',
      contactEmail: contactEmail || user?.email || '',
      message: claimMessage,
    };

    const result = validateResourceClaim(payload);
    if (!result.valid) {
      setClaimErrors(result.errors);
      return;
    }

    setClaiming(true);
    setClaimErrors({});
    try {
      const { savedToCloud } = await onClaimResource(payload, claimTarget);
      setNotice(
        savedToCloud
          ? `已向「${claimTarget.authorName}」送出「${claimTarget.name}」的聯繫訊息並同步至雲端！`
          : `已送出「${claimTarget.name}」的資源媒合聯繫訊息！`
      );
      setClaimMessage('');
      setClaimTarget(null);
    } catch {
      setClaimErrors({ form: '送出聯繫訊息失敗，請稍後再試。' });
    } finally {
      setClaiming(false);
    }
  };

  return (
    <section id="resources" className="scroll-mt-16 border-t border-[#DCE5E0] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-sm font-medium text-[#0D9458] mb-2">資源循環專區</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight">
              讓校園剩餘建材、設備與耗材重獲新生
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#13261E] hover:bg-[#1E3B2F] rounded-xl transition-colors whitespace-nowrap self-start lg:self-auto cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {showCreateForm ? '收合刊登表單' : '刊登循環資源'}
          </button>
        </div>

        {/* Filter Bar: 全部 / 找資源 / 資源招領 + 免費 / 售出 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div
            role="tablist"
            aria-label="資源循環方向篩選"
            className="inline-flex items-center gap-1 p-1.5 bg-[#E8EFEA] rounded-xl self-start"
          >
            {RESOURCE_FILTER_OPTIONS.map((option) => {
              const active = listingFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setListingFilter(option)}
                  className={`relative px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D9458] font-semibold' : 'text-[#4B6359] hover:text-[#13261E]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="resource-filter-active"
                      className="absolute inset-0 bg-white rounded-lg shadow-sm"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <span className="text-[#4B6359]">條件篩選：</span>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F3F7F5] border border-[#DCE5E0] rounded-lg">
              {(['全部', '免費', '售出'] as const).map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => setConditionFilter(cond)}
                  aria-pressed={conditionFilter === cond}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    conditionFilter === cond
                      ? 'bg-white text-[#13261E] font-semibold shadow-xs'
                      : 'text-[#4B6359] hover:text-[#13261E]'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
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
              aria-label="關閉資源通知"
              className="p-1 text-[#0E5E3A] hover:bg-[#D5EFE1] rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Inline Create Resource Drawer */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              onSubmit={handleCreateSubmit}
              noValidate
              className="mb-10 p-6 sm:p-8 rounded-2xl bg-[#F8FAF9] border border-[#DCE5E0] space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#13261E]">刊登循環物資（找資源／資源招領）</h3>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  aria-label="取消刊登"
                  className="p-1.5 text-[#4B6359] hover:text-[#13261E] rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="res-name" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    資源名稱 *
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="例如：展覽餘留壓克力板"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                  />
                  {createErrors.name && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {createErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#13261E] mb-1.5">刊登類別 *</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['資源招領', '找資源'] as ResourceListingType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setListingType(type)}
                        aria-pressed={listingType === type}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                          listingType === type
                            ? 'bg-[#0D9458] text-white border-[#0D9458]'
                            : 'bg-white text-[#4B6359] border-[#CEDBD4] hover:text-[#13261E]'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    交易條件（免費／售出）*
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['免費', '售出'] as ResourceCondition[]).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setCondition(cond)}
                        aria-pressed={condition === cond}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                          condition === cond
                            ? 'bg-[#13261E] text-white border-[#13261E]'
                            : 'bg-white text-[#4B6359] border-[#CEDBD4] hover:text-[#13261E]'
                        }`}
                      >
                        {cond}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="res-qty" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    單位量 *
                  </label>
                  <input
                    id="res-qty"
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="例如：15 片 / 10 公斤 / 3 台"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                  />
                  {createErrors.quantity && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {createErrors.quantity}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-location" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    校園／面交地點 *
                  </label>
                  <input
                    id="res-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="例如：台北市大安區・台大工綜館"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                  />
                  {createErrors.location && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {createErrors.location}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="res-author" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    張貼團隊／稱呼 *
                  </label>
                  <input
                    id="res-author"
                    type="text"
                    value={authorName || user?.displayName || ''}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="例如：建築系木工社"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                  />
                  {createErrors.authorName && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {createErrors.authorName}
                    </p>
                  )}
                </div>
              </div>

              {condition === '售出' && (
                <div className="max-w-md">
                  <label htmlFor="res-price" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    售出金額／預算說明 *
                  </label>
                  <input
                    id="res-price"
                    type="text"
                    value={priceNote}
                    onChange={(e) => setPriceNote(e.target.value)}
                    placeholder="例如：NT$ 150 / 片（公益轉讓價）"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                  />
                  {createErrors.priceNote && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {createErrors.priceNote}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="res-desc" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                  物資狀況與交接備註 *
                </label>
                <textarea
                  id="res-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="說明材質尺寸、使用狀況、是否需自備載具等資訊..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458]"
                />
                {createErrors.description && (
                  <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                    {createErrors.description}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-[#4B6359] bg-white border border-[#DCE5E0] rounded-xl cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {creating ? '刊登中...' : '送出刊登'}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Resource Listing Grid */}
        {filtered.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#F8FAF9] border border-[#DCE5E0] text-center">
            <p className="text-sm text-[#4B6359] mb-4">目前此篩選條件下尚無資源清單。</p>
            <button
              type="button"
              onClick={() => {
                setListingFilter('全部');
                setConditionFilter('全部');
              }}
              className="px-4 py-2 text-xs font-semibold text-[#0D9458] bg-white border border-[#DCE5E0] rounded-lg cursor-pointer"
            >
              重設篩選
            </button>
          </div>
        ) : (
          <div
            data-testid="resources-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filtered.map((item) => {
              const isClaimed = claimedResourceIds.includes(item.id);
              const isFree = item.condition === '免費';
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.28 }}
                  whileHover={{ y: -3 }}
                  data-testid={`resource-card-${item.id}`}
                  className="p-6 rounded-2xl bg-[#F8FAF9] border border-[#DCE5E0] hover:bg-white hover:border-[#0D9458]/45 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <div className="flex items-center gap-2 text-[#4B6359]">
                        <span
                          className={`font-semibold ${
                            item.listingType === '資源招領' ? 'text-[#0D9458]' : 'text-[#B45309]'
                          }`}
                        >
                          {item.listingType}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{item.createdLabel}</span>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          isFree ? 'text-[#0D9458]' : 'text-[#B45309]'
                        }`}
                      >
                        條件：{item.condition}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#13261E] mb-2">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#4B6359] leading-relaxed mb-5">
                      {item.description}
                    </p>

                    <dl className="pt-4 border-t border-[#DCE5E0] grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <dt className="text-[#4B6359] mb-0.5">單位量</dt>
                        <dd className="font-mono tabular-nums font-semibold text-[#13261E]">
                          {item.quantity}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#4B6359] mb-0.5">費用／備註</dt>
                        <dd className="font-semibold text-[#13261E] truncate" title={item.priceNote}>
                          {item.priceNote || (isFree ? '免費結緣' : '議價')}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-[#4B6359] mb-0.5">面交／需求地點</dt>
                        <dd className="text-[#13261E] font-medium">{item.location}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#DCE5E0] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#4B6359] truncate">
                      張貼：{item.authorName}
                    </span>
                    <button
                      type="button"
                      disabled={isClaimed}
                      onClick={() => {
                        setClaimTarget(item);
                        setClaimErrors({});
                      }}
                      aria-label={`${item.listingType === '資源招領' ? '申請招領' : '提供資源'}：${item.name}`}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        isClaimed
                          ? 'bg-[#E2EFE8] text-[#0E5E3A] cursor-default'
                          : 'bg-white border border-[#13261E] text-[#13261E] hover:bg-[#13261E] hover:text-white cursor-pointer'
                      }`}
                    >
                      {isClaimed
                        ? '已送出聯繫'
                        : item.listingType === '資源招領'
                          ? '申請招領'
                          : '我有資源'}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Resource Claim / Offer Modal */}
      <AnimatePresence>
        {claimTarget && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="claim-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#13261E]/55 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="bg-white border border-[#DCE5E0] rounded-2xl max-w-md w-full p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold text-[#0D9458] mb-1">
                    {claimTarget.listingType} · {claimTarget.condition} · {claimTarget.quantity}
                  </p>
                  <h3 id="claim-modal-title" className="text-lg font-bold text-[#13261E]">
                    聯繫「{claimTarget.name}」
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setClaimTarget(null)}
                  aria-label="關閉資源聯繫視窗"
                  className="p-1.5 text-[#4B6359] hover:text-[#13261E] rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleClaimSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="claim-name" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    聯絡人姓名／團隊名稱 *
                  </label>
                  <input
                    id="claim-name"
                    type="text"
                    value={claimerName || user?.displayName || ''}
                    onChange={(e) => setClaimerName(e.target.value)}
                    placeholder="例如：成大環工循環小隊"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {claimErrors.claimerName && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {claimErrors.claimerName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="claim-email" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    聯絡電子信箱 *
                  </label>
                  <input
                    id="claim-email"
                    type="email"
                    value={contactEmail || user?.email || ''}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="team@university.edu.tw"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {claimErrors.contactEmail && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {claimErrors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="claim-msg" className="block text-xs font-semibold text-[#13261E] mb-1.5">
                    需求數量、用途與可面交時段 *
                  </label>
                  <textarea
                    id="claim-msg"
                    rows={3}
                    value={claimMessage}
                    onChange={(e) => setClaimMessage(e.target.value)}
                    placeholder="例如：我們需要其中 8 片用於屋頂堆肥箱，下週三下午可自備貨車前往..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {claimErrors.message && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {claimErrors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setClaimTarget(null)}
                    className="px-4 py-2 text-sm font-medium text-[#4B6359] bg-[#EEF3F0] rounded-xl cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={claiming}
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] disabled:opacity-60 rounded-xl cursor-pointer"
                  >
                    {claiming ? '送出中...' : '送出聯繫'}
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
