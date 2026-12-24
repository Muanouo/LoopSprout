import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ASSET_IMAGES } from '../data/seedData';
import type { SectionId } from '../types';
import { SafeImage } from './SafeImage';

interface HomeSectionProps {
  projectCount: number;
  resourceCount: number;
  corporateCount: number;
  onNavigate: (section: SectionId) => void;
}

const DIRECTORY_MODULES: {
  id: SectionId;
  index: string;
  title: string;
  description: string;
  cta: string;
  gridSpan: string;
  highlight?: boolean;
}[] = [
  {
    id: 'join',
    index: '01',
    title: '「我要加入」永續專案一覽',
    description:
      '依 SDGs、藝文、環境、健康、科技五大領域探索全台大專生企劃，瀏覽現場照片輪播與所需技能清單，一鍵送出加入報名。',
    cta: '探索招募中專案',
    gridSpan: 'lg:col-span-7',
    highlight: true,
  },
  {
    id: 'launch',
    index: '02',
    title: '「我要發起計劃」張貼專區',
    description:
      '三分鐘填寫企劃摘要、招募專長與輪播圖片，即時預覽卡片呈現，向跨校夥伴發出號召。',
    cta: '開始張貼企劃',
    gridSpan: 'lg:col-span-5',
  },
  {
    id: 'resources',
    index: '03',
    title: '資源循環專區',
    description:
      '讓畢展板材、零碼布料、太陽能板與二手儀器繼續流動。支援「找資源」與「資源招領」雙向篩選。',
    cta: '前往物資媒合',
    gridSpan: 'lg:col-span-5',
  },
  {
    id: 'corporate',
    index: '04',
    title: '企業支持專區',
    description:
      '串聯關注 ESG 與永續人才的企業與基金會，提供專案經費斗內或實質產學合作邀約管道，協助青年提案走完最後一哩路。',
    cta: '瀏覽企業合作',
    gridSpan: 'lg:col-span-7',
    highlight: true,
  },
];

const TUTORIAL_STEPS = [
  {
    step: '01. 聚焦循環永續議題與行動目標',
    detail:
      '先釐清企劃想解決的校園或在地問題（如剩食減量、海廢再生、舊物修繕或低碳科技），用 2–3 句具體說明預計產出的實作成果與影響範圍。',
    tip: '具體數據（例如預計回收公斤數、服務人數）最能提升跨校夥伴的信任感。',
  },
  {
    step: '02. 盤點夥伴專長與循環物資清單',
    detail:
      '將需求拆解為「所需技能」（如工業設計、韌體開發、社群影像）與「所需資源」（如二手木棧板、寬口玻璃罐），讓不同科系同學一眼知道能如何切入。',
    tip: '善用逗號分隔技能標籤，最多可列 8 項，同步也能在資源循環專區刊登找資源。',
  },
  {
    step: '03. 上傳現場照片並完成發布媒合',
    detail:
      '挑選 2–3 張草圖、原型或場域照片組成專案輪播，送出後即刻上架至「我要加入」專區；登入 Google 帳號可永久雲端保存並接收夥伴報名。',
    tip: '專案上線後可將連結分享至系學會或社團，企業支持專區也會自動收錄您的專案選項。',
  },
];

export function HomeSection({
  projectCount,
  resourceCount,
  corporateCount,
  onNavigate,
}: HomeSectionProps) {
  const heroMediaRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroMediaRef,
    offset: ['start end', 'end start'],
  });
  const heroImageY = useTransform(scrollYProgress, [0, 1], [-10, 14]);

  return (
    <section id="home" className="relative scroll-mt-16">
      {/* Hero Split */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-[#0D9458] tracking-wide mb-4">
                全台大專青年循環永續共創與徵才平台
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#13261E] leading-[1.12] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                讓每一個永續好點子，找到並肩實踐的夥伴。
              </h1>
              <p className="text-base sm:text-lg text-[#4B6359] leading-relaxed max-w-xl mb-8">
                在循芽計畫，任何大專青年都能上傳呼應循環經濟與永續發展的專案企劃，招募跨領域隊友、交換校園閒置循環物資，並媒合企業經費與產學支持。
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('join')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#0D9458] hover:bg-[#0A7A48] rounded-xl transition-transform duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9458]"
                >
                  探索永續專案
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('launch')}
                  className="inline-flex items-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-[#13261E] bg-[#EEF3F0] hover:bg-[#DFE9E3] rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9458]"
                >
                  我要發起計劃
                </button>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#DCE5E0] text-xs text-[#4B6359] flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>跨校自由組隊</span>
              <span aria-hidden="true">·</span>
              <span>循環物資零浪費</span>
              <span aria-hidden="true">·</span>
              <span>透明企業產學媒合</span>
            </div>
          </div>

          <motion.div
            ref={heroMediaRef}
            initial={{ opacity: 0.92, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#E7F0EB] border border-[#DCE5E0] min-h-[280px] sm:min-h-[360px]"
          >
            <motion.div style={{ y: heroImageY }} className="w-full h-full scale-[1.04]">
              <SafeImage
                src={ASSET_IMAGES.heroCampus}
                alt="大專青年團隊在陽光校園中庭圍繞再生木料模型與永續藍圖熱烈討論"
                className="w-full h-full object-cover lg:h-full"
              />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D1E16]/85 via-[#0D1E16]/45 to-transparent px-5 sm:px-6 py-4 sm:py-5 text-white">
              <p className="text-xs sm:text-sm font-medium leading-snug">
                2026 冬季跨校共創期進行中 — 涵蓋 SDGs、藝文、環境、健康與永續科技
              </p>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column quantitative proof strip below hero */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DCE5E0] border border-[#DCE5E0] rounded-2xl overflow-hidden">
          <div className="bg-white px-6 py-5">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#13261E]">
              {projectCount}
            </div>
            <div className="text-xs sm:text-sm text-[#4B6359] mt-1">招募中循環永續專案</div>
          </div>
          <div className="bg-white px-6 py-5">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#13261E]">
              {resourceCount}
            </div>
            <div className="text-xs sm:text-sm text-[#4B6359] mt-1">流通中校園循環物資</div>
          </div>
          <div className="bg-white px-6 py-5">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#13261E]">
              {corporateCount}
            </div>
            <div className="text-xs sm:text-sm text-[#4B6359] mt-1">企業經費與產學支持紀錄</div>
          </div>
          <div className="bg-white px-6 py-5">
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#0D9458]">
              100%
            </div>
            <div className="text-xs sm:text-sm text-[#4B6359] mt-1">學生提案免費開放刊登</div>
          </div>
        </div>
      </div>

      {/* Site Navigation Directory (Balanced 12-Col Asymmetric Bento Grid) */}
      <div className="border-t border-[#DCE5E0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-sm font-medium text-[#0D9458] mb-2">網站導覽</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight">
                四大專區串聯提案、人才、物資與企業資源
              </h2>
            </div>
            <p className="text-sm text-[#4B6359] max-w-md">
              點擊任一專區卡片即可快速前往操作，從靈感發起一路走到落地執行。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {DIRECTORY_MODULES.map((mod, idx) => (
              <motion.button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -4 }}
                className={`group text-left p-7 rounded-2xl border border-[#DCE5E0] hover:bg-white hover:border-[#0D9458]/50 transition-colors flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9458] ${
                  mod.gridSpan
                } ${mod.highlight ? 'bg-[#EFF7F2]' : 'bg-[#F8FAF9]'}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#0D9458]">
                      {mod.index}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#4B6359] group-hover:text-[#0D9458] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-[#13261E] mb-2.5">{mod.title}</h3>
                  <p className="text-sm text-[#4B6359] leading-relaxed">{mod.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#DCE5E0]/80 text-sm font-semibold text-[#0D9458] inline-flex items-center gap-1.5">
                  <span>{mod.cta}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Project Upload & Posting Tutorial */}
      <div className="border-t border-[#DCE5E0] bg-[#F8FAF9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="text-sm font-medium text-[#0D9458] mb-2">專案上傳張貼教學</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#13261E] tracking-tight mb-4">
                三個步驟，讓全台校園看見你的循環企劃
              </h2>
              <p className="text-sm text-[#4B6359] leading-relaxed mb-6">
                無論是期末課程延伸、跨校社團實驗，或剛萌芽的社區永續想法，只要呼應減廢、再生或社會永續，都歡迎照著右側指引發布。
              </p>
              <button
                type="button"
                onClick={() => onNavigate('launch')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#13261E] hover:bg-[#1E3B2F] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                立即前往發起計劃
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#DCE5E0] border-y border-[#DCE5E0]">
              {TUTORIAL_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="py-7 first:pt-6 last:pb-6"
                >
                  <h3 className="text-lg font-bold text-[#13261E] mb-2">{item.step}</h3>
                  <p className="text-sm sm:text-base text-[#395047] leading-relaxed mb-3">
                    {item.detail}
                  </p>
                  <p className="text-xs text-[#0D9458] font-medium">實作小提醒：{item.tip}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
