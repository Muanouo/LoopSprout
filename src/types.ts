export type ProjectCategory = 'SDGs' | '藝文' | '環境' | '健康' | '科技';
export type ProjectFilterCategory = '全部' | ProjectCategory;

export type ResourceListingType = '找資源' | '資源招領';
export type ResourceFilterType = '全部' | ResourceListingType;
export type ResourceCondition = '免費' | '售出';

export type CorporateSupportType = '經費斗內' | '產學合作';

export type SectionId = 'home' | 'launch' | 'join' | 'resources' | 'corporate';

export interface ProjectSlide {
  url: string;
  caption: string;
}

export interface SustainabilityProject {
  id: string;
  title: string;
  category: ProjectCategory;
  summary: string;
  school: string;
  neededSkills: string[];
  neededResources: string[];
  photos: string[];
  photoCaptions?: string[];
  authorId: string;
  authorName: string;
  applicantCount: number;
  status: 'recruiting' | 'in_progress' | 'completed';
  visibility: 'public';
  createdLabel: string;
  source: 'seed' | 'firestore' | 'local';
}

export interface ProjectApplicationInput {
  projectId: string;
  applicantName: string;
  schoolDepartment: string;
  contactEmail: string;
  skillsOffered: string;
  motivation: string;
}

export interface ProjectCreateInput {
  title: string;
  category: ProjectCategory;
  summary: string;
  school: string;
  neededSkillsText: string;
  neededResourcesText: string;
  photos: string[];
  authorName: string;
}

export interface CircularResource {
  id: string;
  name: string;
  listingType: ResourceListingType;
  condition: ResourceCondition;
  priceNote: string;
  quantity: string;
  location: string;
  description: string;
  authorId: string;
  authorName: string;
  status: 'open' | 'matched' | 'closed';
  visibility: 'public';
  createdLabel: string;
  source: 'seed' | 'firestore' | 'local';
}

export interface ResourceCreateInput {
  name: string;
  listingType: ResourceListingType;
  condition: ResourceCondition;
  priceNote: string;
  quantity: string;
  location: string;
  description: string;
  authorName: string;
}

export interface ResourceClaimInput {
  resourceId: string;
  claimerName: string;
  contactEmail: string;
  message: string;
}

export interface CorporateSupportRecord {
  id: string;
  organizationName: string;
  supportType: CorporateSupportType;
  targetProjectTitle: string;
  budgetOrScope: string;
  message: string;
  status: 'submitted' | 'reviewing' | 'confirmed';
  createdLabel: string;
  source: 'seed' | 'firestore' | 'local';
}

export interface CorporateSupportInput {
  organizationName: string;
  contactName: string;
  contactEmail: string;
  supportType: CorporateSupportType;
  targetProjectTitle: string;
  budgetOrScope: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
