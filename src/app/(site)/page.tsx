import {
  getEducations,
  getExperiences,
  getProfile,
  getProjects,
  getSettings,
  getSkillCategories,
} from "@/lib/api";
import type { Education, Experience, Profile, Project, SiteSetting, SkillCategory } from "@/types";
import { Hero } from "@/components/site/hero";
import { AboutSection } from "@/components/site/about-section";
import { Projects } from "@/components/site/projects";
import { TechStack } from "@/components/site/tech-stack";
import { Timeline } from "@/components/site/timeline";
import { Contact } from "@/components/site/contact";
import { DataUnavailable } from "@/components/site/data-unavailable";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profileResult, settingsResult, projectsResult, skillsResult, experiencesResult, educationsResult] =
    await Promise.allSettled([
      getProfile(),
      getSettings(),
      getProjects("?featured=true&limit=4"),
      getSkillCategories(),
      getExperiences(),
      getEducations(),
    ]);

  const profile: Profile | null =
    profileResult.status === "fulfilled" ? profileResult.value : null;
  const settings: SiteSetting | null =
    settingsResult.status === "fulfilled" ? settingsResult.value : null;
  let projects: Project[] =
    projectsResult.status === "fulfilled" ? projectsResult.value.data : [];

  if (projects.length === 0) {
    try {
      const latestProjects = await getProjects("?limit=4");
      projects = latestProjects.data;
    } catch {
      projects = [];
    }
  }
  const categories: SkillCategory[] =
    skillsResult.status === "fulfilled" ? skillsResult.value : [];
  const experiences: Experience[] =
    experiencesResult.status === "fulfilled" ? experiencesResult.value : [];
  const educations: Education[] =
    educationsResult.status === "fulfilled" ? educationsResult.value : [];

  if (!profile) {
    return (
      <div className="pt-20">
        <DataUnavailable label="portfolio" />
      </div>
    );
  }

  return (
    <>
      <Hero profile={profile} settings={settings} />
      <AboutSection profile={profile} />
      <TechStack categories={categories} />
      <Projects projects={projects} />
      <Timeline experiences={experiences} educations={educations} />
      <Contact profile={profile} />
    </>
  );
}
