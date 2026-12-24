import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  CorporateSupportInput,
  CorporateSupportRecord,
  CorporateSupportType,
  SustainabilityProject,
} from '../types';
import { validateCorporateSupport } from '../utils/platformLogic';

interface CorporateSectionProps {
  projects: SustainabilityProject[];
  supports: CorporateSupportRecord[];
  user: User | null;
  onSubmitCorporateSupport: (
    input: CorporateSupportInput
  ) => Promise<{ savedToCloud: boolean }>;
}

const DONATION_PRESETS = [
  'NT$ 15,000（原型耗材種子補助）',
  'NT$ 50,000（單一專案完整落地補助）',
  'NT$ 100,000（跨校示範場域共建基金）',
];

const COLLAB_PRESETS = [
  '提供再生材料／實驗設備與技術業師輔導',
  '共同開發 ESG 永續議題專題與實習名額',
  '開放企業場域作為學生原型實證基地',
];

export function CorporateSection({
  projects,
  supports,
  user,
  onSubmitCorporateSupport,
}: CorporateSectionProps) {
  const [supportType, setSupportType] = useState<CorporateSupportType>('經費斗內');
  const [organizationName, setOrganizationName] = useState('');
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [targetProjectTitle, setTargetProjectTitle] = useState(
    projects[0]?.title || '循芽計畫青年永續總基金'
  );
  const [budgetOrScope, setBudgetOrScope] = useState(DONATION_PRESETS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSwitchType = (nextType: CorporateSupportType) => {
    setSupportType(nextType);
    setBudgetOrScope(nextType === '經費斗內' ? DONATION_PRESETS[0] : COLLAB_PRESETS[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: CorporateSupportInput = {
      organizationName,
      contactName: contactName || user?.displayName || '',
      contactEmail: contactEmail || user?.email || '',
      supportType,
      targetProjectTitle,
      budgetOrScope,
      message,
    };

    const result = validateCorporateSupport(payload);
    if (!result.valid) {
      setErrors(result.errors);
      setSuccessMsg(null);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const { savedToCloud } = await onSubmitCorporateSupport(payload);
      setSuccessMsg(
        savedToCloud
          ? `感謝「${payload.organizationName.trim()}」提交${payload.supportType}意向！紀錄已加密同步至雲端。`
          : `感謝「${payload.organizationName.trim()}」提交${payload.supportType}意向！已更新於右側最新支持紀錄。`
      );
      setOrganizationName('');
      setMessage('');
    } catch {
      setErrors({ form: '送出企業支持表單時發生錯誤，請稍後再試。' });
    } finally {
      setSubmitting(false);
    }
  };

  const currentPresets = supportType === '經費斗內' ? DONATION_PRESETS : COLLAB_PRESETS;

  return (
    <section id="corporate" className="scroll-mt-16 border-t border-[#DCE5E0] bg-[#F8FAF9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium text-[#0D9458] mb-2">企業支持專區</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight mb-3">
            以專案經費斗內或產學合作，投資下一代循環永續行動者
          </h2>
          <p className="text-sm sm:text-base text-[#4B6359] leading-relaxed">
            支持大專青年將循環設計從草圖推向場域實測。所有經費補助與產學合作皆採公開透明對接，協助企業落實 ESG 社會影響力與前期永續人才培育。
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Interactive Support Form */}
          <div className="lg:col-span-7 bg-white border border-[#DCE5E0] rounded-2xl p-6 sm:p-8">
            {/* Mode Switch */}
            <div
              role="tablist"
              aria-label="選擇企業支持方式"
              className="grid grid-cols-2 gap-1.5 p-1.5 bg-[#EEF3F0] rounded-xl mb-6"
            >
              {(['經費斗內', '產學合作'] as CorporateSupportType[]).map((mode) => {
                const active = supportType === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitchType(mode)}
                    className={`relative py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                      active ? 'text-[#0D9458]' : 'text-[#4B6359] hover:text-[#13261E]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="corporate-mode-active"
                        className="absolute inset-0 bg-white rounded-lg shadow-sm"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10">
                      {mode === '經費斗內' ? '專案經費斗內' : '產學合作邀約'}
                    </span>
                  </button>
                );
              })}
            </div>

            {successMsg && (
              <div
                role="status"
                className="mb-6 p-4 rounded-xl bg-[#ECF8F1] border border-[#B5E2CA] text-sm text-[#0E5E3A] flex items-center justify-between gap-3"
              >
                <span>{successMsg}</span>
                <button
                  type="button"
                  onClick={() => setSuccessMsg(null)}
                  aria-label="關閉企業支持通知"
                  className="p-1 text-[#0E5E3A] hover:bg-[#D5EFE1] rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="corp-org"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    企業／基金會／機構名稱 *
                  </label>
                  <input
                    id="corp-org"
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="例如：森源循環科技股份有限公司"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {errors.organizationName && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {errors.organizationName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="corp-contact"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    聯絡窗口姓名 *
                  </label>
                  <input
                    id="corp-contact"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="例如：林經理"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {errors.contactName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="corp-email"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    企業電子信箱（加密保護，不公開展示）*
                  </label>
                  <input
                    id="corp-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="esg@company.com.tw"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  />
                  {errors.contactEmail && (
                    <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                      {errors.contactEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="corp-target"
                    className="block text-xs font-semibold text-[#13261E] mb-1.5"
                  >
                    指定支持專案或領域 *
                  </label>
                  <select
                    id="corp-target"
                    value={targetProjectTitle}
                    onChange={(e) => setTargetProjectTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                  >
                    <option value="循芽計畫青年永續總基金">不指定（納入青年永續總基金）</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.title}>
                        [{p.category}] {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="corp-budget"
                  className="block text-xs font-semibold text-[#13261E] mb-1.5"
                >
                  {supportType === '經費斗內' ? '預計斗內經費方案 *' : '預計產學合作模式 *'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2.5">
                  {currentPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBudgetOrScope(preset)}
                      className={`text-left px-3 py-2 text-xs rounded-lg border transition-colors cursor-pointer ${
                        budgetOrScope === preset
                          ? 'bg-[#EFF7F2] border-[#0D9458] text-[#0E5E3A] font-semibold'
                          : 'bg-[#F8FAF9] border-[#DCE5E0] text-[#4B6359] hover:text-[#13261E]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  id="corp-budget"
                  type="text"
                  value={budgetOrScope}
                  onChange={(e) => setBudgetOrScope(e.target.value)}
                  placeholder="亦可自行輸入預計補助金額或合作條件"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white"
                />
                {errors.budgetOrScope && (
                  <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                    {errors.budgetOrScope}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="corp-msg"
                  className="block text-xs font-semibold text-[#13261E] mb-1.5"
                >
                  合作期待與聯繫說明 *
                </label>
                <textarea
                  id="corp-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="簡述貴單位期待的成果報告形式、業師交流方式或合適的會議聯繫時段..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#CEDBD4] rounded-xl focus:outline-none focus:border-[#0D9458] focus:bg-white resize-y"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#B91C1C]" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              {errors.form && (
                <p className="text-xs text-[#B91C1C]" role="alert">
                  {errors.form}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                {submitting
                  ? '正在送出意向...'
                  : supportType === '經費斗內'
                    ? '送出專案經費斗內意向'
                    : '送出產學合作邀約'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Adjacent Proof / Active Corporate Support Ledger */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-baseline justify-between">
              <h3 className="text-lg font-bold text-[#13261E]">近期企業支持與產學媒合</h3>
              <span
                data-testid="corporate-support-count"
                className="font-mono tabular-nums text-xs text-[#4B6359]"
              >
                共 {supports.length} 筆
              </span>
            </div>

            <div className="divide-y divide-[#DCE5E0] border-y border-[#DCE5E0]">
              {supports.map((item) => (
                <article key={item.id} className="py-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#4B6359] mb-1.5">
                    <span
                      className={`font-semibold ${
                        item.supportType === '經費斗內' ? 'text-[#0D9458]' : 'text-[#B45309]'
                      }`}
                    >
                      {item.supportType}
                    </span>
                    <span className="font-mono tabular-nums">{item.createdLabel}</span>
                  </div>
                  <h4 className="text-base font-bold text-[#13261E] mb-1">
                    {item.organizationName}
                  </h4>
                  <p className="text-xs text-[#4B6359] mb-2">
                    支持對象：<span className="text-[#13261E] font-medium">{item.targetProjectTitle}</span>
                  </p>
                  <p className="text-xs font-semibold text-[#0E5E3A] mb-1.5">
                    {item.budgetOrScope}
                  </p>
                  <p className="text-xs text-[#4B6359] leading-relaxed">{item.message}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
