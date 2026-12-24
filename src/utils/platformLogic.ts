import type {
  CircularResource,
  CorporateSupportInput,
  ProjectApplicationInput,
  ProjectCategory,
  ProjectCreateInput,
  ProjectFilterCategory,
  ResourceClaimInput,
  ResourceCreateInput,
  ResourceFilterType,
  SustainabilityProject,
  ValidationResult,
} from '../types';

export const PROJECT_CATEGORIES: ProjectCategory[] = ['SDGs', '藝文', '環境', '健康', '科技'];
export const PROJECT_FILTER_OPTIONS: ProjectFilterCategory[] = ['全部', 'SDGs', '藝文', '環境', '健康', '科技'];
export const RESOURCE_FILTER_OPTIONS: ResourceFilterType[] = ['全部', '找資源', '資源招領'];

// Blueprint-synchronized bounds (mirrors firebase-blueprint.json & firestore.rules)
export const LIMITS = {
  TITLE_MIN: 2,
  TITLE_MAX: 80,
  SUMMARY_MIN: 10,
  SUMMARY_MAX: 600,
  SCHOOL_MIN: 2,
  SCHOOL_MAX: 60,
  NAME_MIN: 1,
  NAME_MAX: 50,
  EMAIL_MIN: 5,
  EMAIL_MAX: 120,
  SKILLS_MAX_ITEMS: 8,
  RESOURCES_MAX_ITEMS: 8,
  PHOTOS_MIN_ITEMS: 1,
  PHOTOS_MAX_ITEMS: 6,
  RESOURCE_DESC_MIN: 5,
  RESOURCE_DESC_MAX: 400,
  QUANTITY_MIN: 1,
  QUANTITY_MAX: 40,
  PRICE_NOTE_MAX: 40,
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 600,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseTagList(raw: string, maxItems: number): string[] {
  return raw
    .split(/[、,，\n/]+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function stepCarouselIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

export function filterProjects(
  projects: SustainabilityProject[],
  category: ProjectFilterCategory,
  searchQuery = ''
): SustainabilityProject[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === '全部' || project.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      project.title,
      project.summary,
      project.school,
      project.authorName,
      ...project.neededSkills,
      ...project.neededResources,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function filterResources(
  resources: CircularResource[],
  listingFilter: ResourceFilterType,
  conditionFilter: '全部' | '免費' | '售出' = '全部'
): CircularResource[] {
  return resources.filter((item) => {
    const matchesListing = listingFilter === '全部' || item.listingType === listingFilter;
    const matchesCondition = conditionFilter === '全部' || item.condition === conditionFilter;
    return matchesListing && matchesCondition;
  });
}

export function validateProjectCreate(input: ProjectCreateInput): ValidationResult {
  const errors: Record<string, string> = {};
  const title = input.title.trim();
  const summary = input.summary.trim();
  const school = input.school.trim();
  const authorName = input.authorName.trim();
  const skills = parseTagList(input.neededSkillsText, LIMITS.SKILLS_MAX_ITEMS);
  const resources = parseTagList(input.neededResourcesText, LIMITS.RESOURCES_MAX_ITEMS);

  if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
    errors.title = `專案名稱需介於 ${LIMITS.TITLE_MIN} 至 ${LIMITS.TITLE_MAX} 字之間。`;
  }
  if (!PROJECT_CATEGORIES.includes(input.category)) {
    errors.category = '請選擇有效的永續分類。';
  }
  if (summary.length < LIMITS.SUMMARY_MIN || summary.length > LIMITS.SUMMARY_MAX) {
    errors.summary = `專案說明需介於 ${LIMITS.SUMMARY_MIN} 至 ${LIMITS.SUMMARY_MAX} 字之間。`;
  }
  if (school.length < LIMITS.SCHOOL_MIN || school.length > LIMITS.SCHOOL_MAX) {
    errors.school = `請填寫發起學校或社團名稱（${LIMITS.SCHOOL_MIN}–${LIMITS.SCHOOL_MAX} 字）。`;
  }
  if (authorName.length < LIMITS.NAME_MIN || authorName.length > LIMITS.NAME_MAX) {
    errors.authorName = '請填寫發起人稱呼（1–50 字）。';
  }
  if (skills.length === 0) {
    errors.neededSkillsText = '請至少填寫一項招募技能或夥伴角色（以逗號分隔）。';
  }
  if (resources.length === 0) {
    errors.neededResourcesText = '請至少填寫一項所需資源或循環素材（以逗號分隔）。';
  }
  if (input.photos.length < LIMITS.PHOTOS_MIN_ITEMS || input.photos.length > LIMITS.PHOTOS_MAX_ITEMS) {
    errors.photos = `請選擇 ${LIMITS.PHOTOS_MIN_ITEMS} 至 ${LIMITS.PHOTOS_MAX_ITEMS} 張專案照片供輪播展示。`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProjectApplication(input: ProjectApplicationInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.applicantName.trim();
  const schoolDept = input.schoolDepartment.trim();
  const email = input.contactEmail.trim();
  const skills = input.skillsOffered.trim();
  const motivation = input.motivation.trim();

  if (name.length < LIMITS.NAME_MIN || name.length > LIMITS.NAME_MAX) {
    errors.applicantName = '請填寫您的姓名或暱稱。';
  }
  if (schoolDept.length < 2 || schoolDept.length > 80) {
    errors.schoolDepartment = '請填寫就讀學校與系所（2–80 字）。';
  }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.EMAIL_MAX) {
    errors.contactEmail = '請輸入有效的聯絡電子信箱。';
  }
  if (skills.length < 2 || skills.length > 200) {
    errors.skillsOffered = '請簡述您能投入的專長或可支援項目（至少 2 字）。';
  }
  if (motivation.length < 5 || motivation.length > 500) {
    errors.motivation = '請寫下您想加入此專案的動機與想法（至少 5 字）。';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResourceCreate(input: ResourceCreateInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const quantity = input.quantity.trim();
  const location = input.location.trim();
  const description = input.description.trim();
  const authorName = input.authorName.trim();
  const priceNote = input.priceNote.trim();

  if (name.length < LIMITS.TITLE_MIN || name.length > LIMITS.TITLE_MAX) {
    errors.name = '資源名稱需介於 2 至 80 字之間。';
  }
  if (quantity.length < LIMITS.QUANTITY_MIN || quantity.length > LIMITS.QUANTITY_MAX) {
    errors.quantity = '請填寫明確的單位量（例如：15 公斤、20 片、3 台）。';
  }
  if (location.length < 2 || location.length > 60) {
    errors.location = '請填寫校園或面交地區（2–60 字）。';
  }
  if (input.condition === '售出' && priceNote.length === 0) {
    errors.priceNote = '選擇「售出」時請填寫期望金額或計價方式（例如：NT$ 200 / 批）。';
  }
  if (priceNote.length > LIMITS.PRICE_NOTE_MAX) {
    errors.priceNote = `價格備註不得超過 ${LIMITS.PRICE_NOTE_MAX} 字。`;
  }
  if (description.length < LIMITS.RESOURCE_DESC_MIN || description.length > LIMITS.RESOURCE_DESC_MAX) {
    errors.description = '請描述物資狀況與取用／需求細節（至少 5 字）。';
  }
  if (authorName.length < LIMITS.NAME_MIN || authorName.length > LIMITS.NAME_MAX) {
    errors.authorName = '請填寫張貼人稱呼。';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResourceClaim(input: ResourceClaimInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = input.claimerName.trim();
  const email = input.contactEmail.trim();
  const message = input.message.trim();

  if (name.length < LIMITS.NAME_MIN || name.length > LIMITS.NAME_MAX) {
    errors.claimerName = '請填寫聯絡人姓名或團隊名稱。';
  }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.EMAIL_MAX) {
    errors.contactEmail = '請輸入有效的電子信箱以利回覆。';
  }
  if (message.length < 5 || message.length > 400) {
    errors.message = '請說明預期用途、需求數量或交接時間（至少 5 字）。';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCorporateSupport(input: CorporateSupportInput): ValidationResult {
  const errors: Record<string, string> = {};
  const org = input.organizationName.trim();
  const contactName = input.contactName.trim();
  const email = input.contactEmail.trim();
  const target = input.targetProjectTitle.trim();
  const budget = input.budgetOrScope.trim();
  const message = input.message.trim();

  if (org.length < 2 || org.length > 80) {
    errors.organizationName = '請填寫企業、基金會或單位名稱（2–80 字）。';
  }
  if (contactName.length < 1 || contactName.length > 50) {
    errors.contactName = '請填寫窗口聯絡人姓名。';
  }
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.EMAIL_MAX) {
    errors.contactEmail = '請輸入有效的企業／機構電子信箱。';
  }
  if (target.length < 2 || target.length > 100) {
    errors.targetProjectTitle = '請選擇或填寫欲支持的專案或合作主題。';
  }
  if (budget.length < 2 || budget.length > 100) {
    errors.budgetOrScope = '請填寫預計支持經費額度或產學合作範圍。';
  }
  if (message.length < LIMITS.MESSAGE_MIN || message.length > LIMITS.MESSAGE_MAX) {
    errors.message = '請簡述合作期待、贊助方向或聯繫時段（至少 5 字）。';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
