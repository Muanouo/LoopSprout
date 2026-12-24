import type { SectionId } from '../types';

interface SafetyFooterProps {
  onNavigate: (section: SectionId) => void;
}

const SAFETY_PILLARS = [
  {
    title: '01. 帳號驗證與個資隔離保護',
    body: '所有寫入雲端的專案、報名與合作資料皆須通過 Google 實名信箱驗證；參與者的聯絡信箱與企業聯繫窗口均儲存於獨立權限分層，僅限對應專案發起人與本人檢視，絕不對外公開或轉作商業行銷。',
  },
  {
    title: '02. 校園資源交接與面交安全',
    body: '本平台提供大專青年間之循環物資媒合資訊，不介入實體交易與物流。建議優先約定日間校園公共空間、系辦公室或創客空間面交，並現場確認物資狀況、電器安全標示與收付憑據。',
  },
  {
    title: '03. 專案智慧財產權與經費責信',
    body: '平台上傳之永續企劃著作權歸屬原大專青年團隊所有。企業經費斗內與產學合作皆採雙邊直接議約，請由企業與學生所屬校方或正式立案社團簽署合作備忘錄與收據，平台不代收任何私人款項。',
  },
  {
    title: '04. 內容審核與社群責任規範',
    body: '禁止張貼與循環永續無關之商業廣告、不實募資、違法物品或歧視性言論。如遇可疑招領或異常邀約，請透過信任安全信箱通報，我們將於 24 小時內完成複查並處置。',
  },
];

export function SafetyFooter({ onNavigate }: SafetyFooterProps) {
  return (
    <footer className="bg-[#13261E] text-[#E6EFEA] border-t border-[#1F3A2E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
        <div className="pb-12 border-b border-[#244235]">
          <p className="text-xs font-medium text-[#6EE7B7] tracking-wide mb-2">
            安全性與責任說明
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-8">
            透明、可信賴的青年永續共創準則
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {SAFETY_PILLARS.map((pillar) => (
              <div key={pillar.title}>
                <h3 className="text-sm font-semibold text-white tracking-[0.01em] mb-2.5">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#B8CCC2] leading-relaxed">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 text-xs text-[#9BB4A8]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <span className="font-display text-base font-bold text-white">循芽計畫 LoopSprout</span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>信任與檢舉窗口：trust@loopsprout.org.tw</span>
          </div>

          <nav aria-label="頁尾快速導覽" className="flex flex-wrap items-center gap-5">
            {(
              [
                ['home', '首頁'],
                ['launch', '發起計劃'],
                ['join', '我要加入'],
                ['resources', '資源循環'],
                ['corporate', '企業支持'],
              ] as [SectionId, string][]
            ).map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(id);
                }}
                className="hover:text-white transition-colors whitespace-nowrap"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>

        <p className="mt-6 text-[11px] text-[#7D998C]">
          © 2026 循芽計畫 LoopSprout 大專青年循環永續共創平台。本網站遵循台灣個人資料保護法及開源永續誠信原則運作。
        </p>
      </div>
    </footer>
  );
}
