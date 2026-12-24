import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  filterResources,
  parseTagList,
  stepCarouselIndex,
  validateCorporateSupport,
  validateProjectApplication,
  validateProjectCreate,
  validateResourceClaim,
  validateResourceCreate,
} from './platformLogic';
import type { CircularResource, SustainabilityProject } from '../types';

const mockProjects: SustainabilityProject[] = [
  {
    id: 'p-1',
    title: '海廢漁網再生裝置藝術',
    category: '藝文',
    summary: '收集北海岸廢棄漁網，與跨校設計系學生共創校園循環公共座椅。',
    school: '國立臺灣藝術大學',
    neededSkills: ['工業設計', '織品編織'],
    neededResources: ['廢棄漁網', '再生木板'],
    photos: ['/a.jpg', '/b.jpg'],
    authorId: 'u1',
    authorName: '林若曦',
    applicantCount: 4,
    status: 'recruiting',
    visibility: 'public',
    createdLabel: '2026/12/10',
    source: 'seed',
  },
  {
    id: 'p-2',
    title: '太陽能河川微氣候感測網',
    category: '科技',
    summary: '以再生 PLA 外殼結合太陽能板與開源感測器，長期監測校園周邊溪流水質。',
    school: '國立成功大學',
    neededSkills: ['嵌入式開發', '資料視覺化'],
    neededResources: ['小型太陽能板', 'PLA 再生線材'],
    photos: ['/c.jpg'],
    authorId: 'u2',
    authorName: '陳柏宇',
    applicantCount: 7,
    status: 'recruiting',
    visibility: 'public',
    createdLabel: '2026/12/15',
    source: 'seed',
  },
];

const mockResources: CircularResource[] = [
  {
    id: 'r-1',
    name: '畢展餘留樺木夾板',
    listingType: '資源招領',
    condition: '免費',
    priceNote: '免費結緣',
    quantity: '18 片（60x90cm）',
    location: '台北大安區',
    description: '展覽撤場後保存良好，無釘孔裂痕，歡迎設計系或永續團隊領取。',
    authorId: 'u1',
    authorName: '木工實驗室',
    status: 'open',
    visibility: 'public',
    createdLabel: '2026/12/18',
    source: 'seed',
  },
  {
    id: 'r-2',
    name: '二手溫溼度感測模組',
    listingType: '找資源',
    condition: '售出',
    priceNote: '預算 NT$ 1,200 / 批',
    quantity: '10 組',
    location: '台南東區',
    description: '急需用於校園屋頂農園自動滴灌測試，可小額收購或以成果報告回饋。',
    authorId: 'u2',
    authorName: '綠芽創客社',
    status: 'open',
    visibility: 'public',
    createdLabel: '2026/12/19',
    source: 'seed',
  },
];

test('filterProjects returns all for 全部 and filters accurately by category and keyword', () => {
  assert.equal(filterProjects(mockProjects, '全部').length, 2);
  assert.equal(filterProjects(mockProjects, '藝文').length, 1);
  assert.equal(filterProjects(mockProjects, '藝文')[0].id, 'p-1');
  assert.equal(filterProjects(mockProjects, '健康').length, 0);
  assert.equal(filterProjects(mockProjects, '全部', '太陽能').length, 1);
  assert.equal(filterProjects(mockProjects, '全部', '太陽能')[0].id, 'p-2');
});

test('filterResources filters by 找資源 / 資源招領 and 免費 / 售出', () => {
  assert.equal(filterResources(mockResources, '全部').length, 2);
  assert.equal(filterResources(mockResources, '資源招領').length, 1);
  assert.equal(filterResources(mockResources, '資源招領')[0].id, 'r-1');
  assert.equal(filterResources(mockResources, '找資源').length, 1);
  assert.equal(filterResources(mockResources, '全部', '售出')[0].id, 'r-2');
});

test('stepCarouselIndex wraps cleanly in both directions', () => {
  assert.equal(stepCarouselIndex(0, 1, 3), 1);
  assert.equal(stepCarouselIndex(2, 1, 3), 0);
  assert.equal(stepCarouselIndex(0, -1, 3), 2);
  assert.equal(stepCarouselIndex(0, 1, 0), 0);
});

test('parseTagList splits Traditional Chinese and English separators and enforces cap', () => {
  const tags = parseTagList('前端開發、平面設計, 永續研究 / 影像剪輯，社群經營', 4);
  assert.deepEqual(tags, ['前端開發', '平面設計', '永續研究', '影像剪輯']);
});

test('validateProjectCreate rejects empty fields and accepts valid project payloads', () => {
  const invalid = validateProjectCreate({
    title: '',
    category: '環境',
    summary: '太短',
    school: '',
    neededSkillsText: '',
    neededResourcesText: '',
    photos: [],
    authorName: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.summary);
  assert.ok(invalid.errors.photos);

  const valid = validateProjectCreate({
    title: '校園咖啡渣手工皂工坊',
    category: 'SDGs',
    summary: '回收校內三間咖啡廳每日產生的咖啡渣，製成零包裝去角質手工皂回饋社區。',
    school: '國立政治大學',
    neededSkillsText: '化工調製、品牌視覺',
    neededResourcesText: '乾燥咖啡渣、冷製皂模具',
    photos: ['/img1.jpg', '/img2.jpg'],
    authorName: '王晴安',
  });
  assert.equal(valid.valid, true);
});

test('validateProjectApplication validates email and required motivation', () => {
  const bad = validateProjectApplication({
    projectId: 'p-1',
    applicantName: '',
    schoolDepartment: 'A',
    contactEmail: 'not-an-email',
    skillsOffered: '',
    motivation: 'hi',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.contactEmail);
  assert.ok(bad.errors.motivation);

  const good = validateProjectApplication({
    projectId: 'p-1',
    applicantName: '張語宸',
    schoolDepartment: '國立臺北科技大學 工業設計系',
    contactEmail: 'yuchen@ntut.edu.tw',
    skillsOffered: '3D 建模與實體打樣',
    motivation: '長期關注海洋廢棄物再利用，希望能協助結構測試與現場佈展。',
  });
  assert.equal(good.valid, true);
});

test('validateResourceCreate enforces priceNote when condition is 售出', () => {
  const missingPrice = validateResourceCreate({
    name: '再生壓克力板',
    listingType: '資源招領',
    condition: '售出',
    priceNote: '',
    quantity: '12 片',
    location: '台中市西屯區',
    description: '雷射切割餘料，厚度 3mm 透明無刮痕。',
    authorName: '東海建築工作室',
  });
  assert.equal(missingPrice.valid, false);
  assert.ok(missingPrice.errors.priceNote);

  const freeValid = validateResourceCreate({
    name: '再生壓克力板',
    listingType: '資源招領',
    condition: '免費',
    priceNote: '',
    quantity: '12 片',
    location: '台中市西屯區',
    description: '雷射切割餘料，厚度 3mm 透明無刮痕。',
    authorName: '東海建築工作室',
  });
  assert.equal(freeValid.valid, true);
});

test('validateResourceClaim and validateCorporateSupport validate contact info and message length', () => {
  const badClaim = validateResourceClaim({
    resourceId: 'r-1',
    claimerName: '',
    contactEmail: 'bad',
    message: '短',
  });
  assert.equal(badClaim.valid, false);

  const goodCorp = validateCorporateSupport({
    organizationName: '森源循環材料股份有限公司',
    contactName: '周志明',
    contactEmail: 'esg@senyuan.com.tw',
    supportType: '產學合作',
    targetProjectTitle: '太陽能河川微氣候感測網',
    budgetOrScope: '提供再生塑料外殼開模與 NT$ 80,000 研發補助',
    message: '希望能與成功大學團隊接洽，共同測試新型再生複合材料於戶外感測器的耐候性。',
  });
  assert.equal(goodCorp.valid, true);
});
