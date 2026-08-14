import { LessonView } from "@/components/guide/LessonView";
import { GUIDE_LESSONS } from "@/lib/guide-content";

type PageProps = { params: { lessonId: string } };

export default function GuideLessonPage({ params }: PageProps) {
  return <LessonView lessonId={params.lessonId} />;
}

export function generateStaticParams() {
  return GUIDE_LESSONS.map((lesson) => ({ lessonId: lesson.id }));
}
