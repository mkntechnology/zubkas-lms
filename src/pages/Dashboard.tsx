import { useAuth } from '@/context/AuthContext';

interface DashboardProps {
  section: string;
}

export default function Dashboard({ section }: DashboardProps) {
  const { profile } = useAuth();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          {section}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {profile?.full_name
            ? `Signed in as ${profile.full_name}.`
            : 'This section is coming soon.'}
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="text-sm font-medium text-gray-500">
          The {section} page will be built here.
        </p>
      </div>
    </div>
  );
}
