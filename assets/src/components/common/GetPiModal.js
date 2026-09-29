import React, { useState, useEffect } from 'react';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';
import '../../scss/common/_get_modal.scss';

const GetPiModal = () => {
  const { isModalOpen, closeProModal } = useGoodmeetAdmin();

  const [startTime, setStartTime] = useState('2024-10-21 16:00:00');
  const [endTime, setEndTime] = useState('2024-12-10 24:00:00');
  const [showTimer, setShowTimer] = useState(false);

  // Automatically show timer if the times are valid
  const startCountdown = () => {
    const now = new Date();
    if (new Date(startTime) < new Date(endTime) && now < new Date(endTime)) {
      setShowTimer(true);
    } else {
      setShowTimer(false);
    }
  };

  useEffect(() => {
    startCountdown(); // Start countdown automatically
  }, []);

  const handleCheckout = () => {
    if (typeof goodmeetMeetingsData !== 'undefined') {
      // Determine the URL based on is_paying
      const url = goodmeetMeetingsData.is_paying
        ? goodmeetMeetingsData.pricing_url
        : goodmeetMeetingsData.checkout_url;

      if (url) {
        // If it's checkout_url, open in the same tab; otherwise, open in a new tab
        if (goodmeetMeetingsData.is_paying) {
          window.open(url, '_blank'); // Open in a new tab
        } else {
          window.location.href = url; // Redirect in the same tab
        }
      } else {
        console.error('URL not available');
      }
    } else {
      console.error('goodmeetMeetingsData not defined');
    }
  };

  if (!isModalOpen) return null;


  return (
    <div className="goodmeet-modal-overlay" onClick={closeProModal}>
      <div className="goodmeet-modal" onClick={e => e.stopPropagation()}>
        <button className="goodmeet-modal-close" onClick={closeProModal}>×</button>
        <div className="goodmeet-modal-content">
        <h2>Stay Tuned — Something Awesome is on the Way 🎉</h2>
        </div>
      </div>
    </div>
  );
};

export default GetPiModal;
