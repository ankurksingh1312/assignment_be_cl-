import Link from "next/link";

export default function SubmitHealthCheck() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-5xl font-bold">Submit Health Check Page</h1>
      <p className="mt-4 text-xl">
        <Link href="/" className="text-blue-500 hover:underline">
          Go back to Home
        </Link>
      </p>
    </div>
  );
}
