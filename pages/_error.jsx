import Link from "next/link";

function Error({ statusCode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black text-white p-6 text-center">
      <h1 className="text-6xl font-black text-purple-500 mb-4">
        {statusCode ? statusCode : "Error"}
      </h1>
      <p className="text-xl font-semibold mb-6 text-zinc-300">
        {statusCode
          ? `An error ${statusCode} occurred on server`
          : "An unexpected error occurred on the client"}
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg transition-all"
      >
        Return to Home Page
      </Link>
    </div>
  );
}

Error.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 444;
  return { statusCode };
};

export default Error;
