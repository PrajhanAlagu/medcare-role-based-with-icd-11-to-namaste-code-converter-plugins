import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-main-bg text-center">
      <h1 className="text-6xl font-extrabold text-primary">404</h1>
      <h2 className="text-3xl font-bold text-text-primary mt-4">Page Not Found</h2>
      <p className="text-text-secondary mt-2">
        Sorry, the page you are looking for does not exist.We will update if you have ANY queries to share wih us please put it in contact us
      </p>
      <Link
        to="/"
        className="mt-8 inline-block bg-primary text-white px-6 py-3 rounded-full text-lg font-semibold hover:bg-primary-hover transition-colors"
      >
        Go to Homepage
      </Link>
    </div>
  );
};

export default NotFoundPage;
