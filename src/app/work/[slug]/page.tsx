import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudy } from "@/components/work/case-study";
import { caseStudies } from "@/content/case-studies";
import { selectedProjects } from "@/content/projects";
import { pageMetadata } from "@/lib/site-metadata";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return selectedProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = selectedProjects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return pageMetadata(`${project.title} case study · MBD / WORKS`, project.summary, `/work/${project.slug}/`);
}

export default async function WorkPage({ params }: PageProps) {
  const { slug } = await params;
  const project = selectedProjects.find((entry) => entry.slug === slug);
  if (!project) notFound();

  return <CaseStudy project={project} study={caseStudies[project.slug]} />;
}
