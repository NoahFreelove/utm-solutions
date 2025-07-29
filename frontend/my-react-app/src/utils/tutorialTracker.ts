export const useDashboardTutorial = () => {
  const getVisitCount = (): number => {
    return parseInt(localStorage.getItem('dashboardVisits') || '0');
  };

  const incrementVisit = (): number => {
    const newCount = getVisitCount() + 1;
    localStorage.setItem('dashboardVisits', newCount.toString());
    return newCount;
  };

  const shouldShowTutorial = (): boolean => {
    return getVisitCount() < 3;
  };

  const dismissTutorial = (): void => {
    localStorage.setItem('dashboardVisits', '3');
  };

  return { getVisitCount, incrementVisit, shouldShowTutorial, dismissTutorial };
};
