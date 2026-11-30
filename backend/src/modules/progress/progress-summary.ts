// As contagens são derivadas das aulas atuais, não de um agregado obsoleto.
export function summarizeProgress(
  lessons: readonly { progresses: readonly { completed: boolean }[] }[]
) {
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((lesson) =>
    lesson.progresses.some((p) => p.completed)
  ).length;
  return {
    totalLessons,
    completedLessons,
    progressPercent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
  };
}
