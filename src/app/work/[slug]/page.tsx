import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PROJECTS } from "@/data/projectsData";
import Navbar from "@/components/layout/Navbar";
import CaseStudyTour from "@/components/work/CaseStudyTour";

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — Khaled Amr | Case Study`,
    description: project.overview,
    openGraph: {
      title: `${project.title} — Case Study`,
      description: project.overview,
      images: [project.coverImage],
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const nextProject =
    PROJECTS.find((p) => p.slug === project.nextSlug) || PROJECTS[0];

  return (
    <>
      <Navbar />
      <CaseStudyTour project={project} nextProject={nextProject} />
    </>
  );
}
