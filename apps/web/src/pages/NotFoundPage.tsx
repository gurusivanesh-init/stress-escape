import { Link } from 'wouter';

export function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="text-center">
        <h1 className="font-display text-5xl">Quiet room not found.</h1>
        <Link href="/home" className="mt-5 inline-block font-semibold">
          Back to today
        </Link>
      </div>
    </div>
  );
}
