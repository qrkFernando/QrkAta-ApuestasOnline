import React from 'react';
import { useParams } from 'react-router-dom';

const EventDetails: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Event Details</h1>
      <div className="card p-8 text-center">
        <p className="text-gray-600">Event details for event ID: {eventId}</p>
        <p className="text-gray-600 mt-2">Implementation in progress...</p>
      </div>
    </div>
  );
};

export default EventDetails;