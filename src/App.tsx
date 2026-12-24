import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CorporateSection } from './components/CorporateSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeSection } from './components/HomeSection';
import { LaunchProjectSection } from './components/LaunchProjectSection';
import { Navbar } from './components/Navbar';
import { ProjectsSection } from './components/ProjectsSection';
import { ResourcesSection } from './components/ResourcesSection';
import { SafetyFooter } from './components/SafetyFooter';
import {
  SEED_CORPORATE_SUPPORTS,
  SEED_PROJECTS,
  SEED_RESOURCES,
} from './data/seedData';
import {
  auth,
  createCorporateSupportInFirestore,
  createProjectInFirestore,
  createResourceInFirestore,
  fetchPublicProjects,
  fetchPublicResources,
  fetchUserCorporateSupports,
  signInWithGoogle,
  signOutUser,
  submitApplicationInFirestore,
  submitResourceClaimInFirestore,
} from './lib/firebase';
import type {
  CircularResource,
  CorporateSupportInput,
  CorporateSupportRecord,
  ProjectApplicationInput,
  ProjectCreateInput,
  ResourceClaimInput,
  ResourceCreateInput,
  SectionId,
  SustainabilityProject,
} from './types';
import { LIMITS, parseTagList } from './utils/platformLogic';

const LOCAL_STORAGE_KEYS = {
  projects: 'loopsprout_local_projects_v1',
  resources: 'loopsprout_local_resources_v1',
  supports: 'loopsprout_local_supports_v1',
  appliedIds: 'loopsprout_applied_ids_v1',
  claimedIds: 'loopsprout_claimed_ids_v1',
  applicantBoosts: 'loopsprout_applicant_boosts_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function formatToday(): string {
  const now = new Date();
  return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
}

function mergeById<T extends { id: string }>(...lists: T[][]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const list of lists) {
    for (const item of list) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        result.push(item);
      }
    }
  }
  return result;
}

function PlatformApp() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [cloudProjects, setCloudProjects] = useState<SustainabilityProject[]>([]);
  const [localProjects, setLocalProjects] = useState<SustainabilityProject[]>(() =>
    readStorage<SustainabilityProject[]>(LOCAL_STORAGE_KEYS.projects, [])
  );

  const [cloudResources, setCloudResources] = useState<CircularResource[]>([]);
  const [localResources, setLocalResources] = useState<CircularResource[]>(() =>
    readStorage<CircularResource[]>(LOCAL_STORAGE_KEYS.resources, [])
  );

  const [cloudSupports, setCloudSupports] = useState<CorporateSupportRecord[]>([]);
  const [localSupports, setLocalSupports] = useState<CorporateSupportRecord[]>(() =>
    readStorage<CorporateSupportRecord[]>(LOCAL_STORAGE_KEYS.supports, [])
  );

  const [appliedProjectIds, setAppliedProjectIds] = useState<string[]>(() =>
    readStorage<string[]>(LOCAL_STORAGE_KEYS.appliedIds, [])
  );
  const [claimedResourceIds, setClaimedResourceIds] = useState<string[]>(() =>
    readStorage<string[]>(LOCAL_STORAGE_KEYS.claimedIds, [])
  );
  const [applicantBoosts, setApplicantBoosts] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>(LOCAL_STORAGE_KEYS.applicantBoosts, {})
  );

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load public Firestore catalogs + user's private corporate supports when auth is ready
  useEffect(() => {
    if (!authReady) return;
    let active = true;

    void (async () => {
      try {
        const [projectsFromDb, resourcesFromDb] = await Promise.all([
          fetchPublicProjects(),
          fetchPublicResources(),
        ]);
        if (active) {
          setCloudProjects(projectsFromDb);
          setCloudResources(resourcesFromDb);
        }
      } catch {
        // Non-fatal fallback: seed + local items remain fully interactive
      }

      if (user) {
        try {
          const userSupports = await fetchUserCorporateSupports(user);
          if (active) setCloudSupports(userSupports);
        } catch {
          // Non-fatal fallback
        }
      } else if (active) {
        setCloudSupports([]);
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Scroll-spy for navbar highlight
  useEffect(() => {
    const sectionIds: SectionId[] = ['home', 'launch', 'join', 'resources', 'corporate'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const navigateToSection = useCallback((section: SectionId) => {
    setActiveSection(section);
    const target = document.getElementById(section);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthMessage(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthMessage('Google 登入視窗已取消或無法連線，您仍可先於本機模式體驗完整功能。');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  };

  const allProjects = mergeById(localProjects, cloudProjects, SEED_PROJECTS).map((proj) => ({
    ...proj,
    applicantCount: proj.applicantCount + (applicantBoosts[proj.id] || 0),
  }));

  const allResources = mergeById(localResources, cloudResources, SEED_RESOURCES);
  const allSupports = mergeById(localSupports, cloudSupports, SEED_CORPORATE_SUPPORTS);

  const handleCreateProject = async (
    input: ProjectCreateInput
  ): Promise<{ savedToCloud: boolean }> => {
    if (user && user.emailVerified) {
      const created = await createProjectInFirestore(input, user);
      setCloudProjects((prev) => [created, ...prev]);
      return { savedToCloud: true };
    }

    const localProject: SustainabilityProject = {
      id: `local-proj-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      summary: input.summary.trim(),
      school: input.school.trim(),
      neededSkills: parseTagList(input.neededSkillsText, LIMITS.SKILLS_MAX_ITEMS),
      neededResources: parseTagList(input.neededResourcesText, LIMITS.RESOURCES_MAX_ITEMS),
      photos: input.photos.slice(0, LIMITS.PHOTOS_MAX_ITEMS),
      authorId: 'local-guest',
      authorName: input.authorName.trim(),
      applicantCount: 0,
      status: 'recruiting',
      visibility: 'public',
      createdLabel: formatToday(),
      source: 'local',
    };

    setLocalProjects((prev) => {
      const next = [localProject, ...prev];
      writeStorage(LOCAL_STORAGE_KEYS.projects, next);
      return next;
    });
    return { savedToCloud: false };
  };

  const handleApplyProject = async (
    input: ProjectApplicationInput,
    project: SustainabilityProject
  ): Promise<{ savedToCloud: boolean }> => {
    let savedToCloud = false;
    if (user && user.emailVerified && project.source === 'firestore') {
      await submitApplicationInFirestore(input, project.applicantCount, user);
      setCloudProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, applicantCount: p.applicantCount + 1 } : p
        )
      );
      savedToCloud = true;
    } else {
      setApplicantBoosts((prev) => {
        const next = { ...prev, [project.id]: (prev[project.id] || 0) + 1 };
        writeStorage(LOCAL_STORAGE_KEYS.applicantBoosts, next);
        return next;
      });
    }

    setAppliedProjectIds((prev) => {
      const next = prev.includes(project.id) ? prev : [...prev, project.id];
      writeStorage(LOCAL_STORAGE_KEYS.appliedIds, next);
      return next;
    });
    return { savedToCloud };
  };

  const handleCreateResource = async (
    input: ResourceCreateInput
  ): Promise<{ savedToCloud: boolean }> => {
    if (user && user.emailVerified) {
      const created = await createResourceInFirestore(input, user);
      setCloudResources((prev) => [created, ...prev]);
      return { savedToCloud: true };
    }

    const localResource: CircularResource = {
      id: `local-res-${Date.now()}`,
      name: input.name.trim(),
      listingType: input.listingType,
      condition: input.condition,
      priceNote: input.condition === '免費' ? '免費結緣' : input.priceNote.trim(),
      quantity: input.quantity.trim(),
      location: input.location.trim(),
      description: input.description.trim(),
      authorId: 'local-guest',
      authorName: input.authorName.trim(),
      status: 'open',
      visibility: 'public',
      createdLabel: formatToday(),
      source: 'local',
    };

    setLocalResources((prev) => {
      const next = [localResource, ...prev];
      writeStorage(LOCAL_STORAGE_KEYS.resources, next);
      return next;
    });
    return { savedToCloud: false };
  };

  const handleClaimResource = async (
    input: ResourceClaimInput,
    resource: CircularResource
  ): Promise<{ savedToCloud: boolean }> => {
    let savedToCloud = false;
    if (user && user.emailVerified && resource.source === 'firestore') {
      await submitResourceClaimInFirestore(input, user);
      savedToCloud = true;
    }

    setClaimedResourceIds((prev) => {
      const next = prev.includes(resource.id) ? prev : [...prev, resource.id];
      writeStorage(LOCAL_STORAGE_KEYS.claimedIds, next);
      return next;
    });
    return { savedToCloud };
  };

  const handleSubmitCorporateSupport = async (
    input: CorporateSupportInput
  ): Promise<{ savedToCloud: boolean }> => {
    if (user && user.emailVerified) {
      const created = await createCorporateSupportInFirestore(input, user);
      setCloudSupports((prev) => [created, ...prev]);
      return { savedToCloud: true };
    }

    const localRecord: CorporateSupportRecord = {
      id: `local-corp-${Date.now()}`,
      organizationName: input.organizationName.trim(),
      supportType: input.supportType,
      targetProjectTitle: input.targetProjectTitle.trim(),
      budgetOrScope: input.budgetOrScope.trim(),
      message: input.message.trim(),
      status: 'submitted',
      createdLabel: formatToday(),
      source: 'local',
    };

    setLocalSupports((prev) => {
      const next = [localRecord, ...prev];
      writeStorage(LOCAL_STORAGE_KEYS.supports, next);
      return next;
    });
    return { savedToCloud: false };
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#13261E]">
      <Navbar
        activeSection={activeSection}
        onNavigate={navigateToSection}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authMessage && (
        <div
          role="status"
          className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2.5 text-center text-xs text-[#92400E]"
        >
          {authMessage}
        </div>
      )}

      <main className="flex-1">
        <HomeSection
          projectCount={allProjects.length}
          resourceCount={allResources.length}
          corporateCount={allSupports.length}
          onNavigate={navigateToSection}
        />

        <LaunchProjectSection
          user={user}
          onSignIn={handleSignIn}
          onCreateProject={handleCreateProject}
          onJumpToJoin={() => navigateToSection('join')}
        />

        <ProjectsSection
          projects={allProjects}
          appliedProjectIds={appliedProjectIds}
          user={user}
          onApplyProject={handleApplyProject}
          onJumpToLaunch={() => navigateToSection('launch')}
        />

        <ResourcesSection
          resources={allResources}
          claimedResourceIds={claimedResourceIds}
          user={user}
          onCreateResource={handleCreateResource}
          onClaimResource={handleClaimResource}
        />

        <CorporateSection
          projects={allProjects}
          supports={allSupports}
          user={user}
          onSubmitCorporateSupport={handleSubmitCorporateSupport}
        />
      </main>

      <SafetyFooter onNavigate={navigateToSection} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformApp />
    </ErrorBoundary>
  );
}
