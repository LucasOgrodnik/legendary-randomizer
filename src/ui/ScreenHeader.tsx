import { backToMenu } from './nav';

export function ScreenHeader({ title }: { title: string }) {
  return (
    <header className="screen-header">
      <button className="back" onClick={backToMenu} aria-label="Back to menu">
        ‹ Menu
      </button>
      <h1>{title}</h1>
    </header>
  );
}
