function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardHeader() {
  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="ds-page-header text-center">
      <p className="ds-date-kicker" id="currentDateKicker">
        {dateLabel.toUpperCase()}
      </p>
      <h1 className="ds-page-title">Welcome back to your study space</h1>
      <p className="ds-page-subtitle" id="greetingSubtitle">
        {getGreeting()}! Start a focus session or log your study time to keep your momentum going.
      </p>
    </header>
  );
}