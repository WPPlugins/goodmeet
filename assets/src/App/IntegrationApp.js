import React, { useState, useEffect } from 'react';
import '../scss/dashboard/_addon.scss';
const { __ } = wp.i18n;
import SettingIcons from '../components/settings/SettingIcons';
import { ToastContainer, toast } from 'react-toastify';
import Spinner from "../components/common/Spinner";
import { isUpcomming } from '../Helpers';
import { useGoodmeetAdmin } from './GoodmeetAdminContext';

const FEATURES_DATA = [
  {
    key: "woocommerce",
    icon: "",
    iconBg: "#f0f2f5",
    title: "WooCommerce",
    description: "Sell meetings as a product directly through WooCommerce. Customers can purchase and access meetings seamlessly after completing their orders.",
    active: false,
    pro: true,
  },
  {
    key: "woocommerce_booking",
    icon: "",
    iconBg: "#f0f2f5",
    title: "WooCommerce Booking",
    description: "Automatically create meetings when an appointment is booked through WooCommerce Bookings. Simplify scheduling and improve customer experience.",
    active: false,
    pro: true,
  },
  {
    key: "tutor_lms",
    icon: "",
    iconBg: "#f0f2f5",
    title: "Tutor LMS",
    description: "Enable instructors to create and manage meetings directly from the frontend. Easily attach meetings to lessons and courses for seamless online learning.",
    active: false,
    pro: true,
  },
  {
    key: "academy_lms",
    icon: "",
    iconBg: "#f0f2f5",
    title: "Academy LMS",
    description: "Enable instructors to schedule and host meetings from the frontend. Effortlessly link live sessions to courses and lessons for interactive online learning.",
    active: false,
    pro: true,
  },
  {
    key: "learnpress_lms",
    icon: "",
    iconBg: "#f0f2f5",
    title: "LearnPress",
    description: "Enable instructors to create and manage meetings directly from the frontend. Easily attach meetings to lessons and courses for seamless online learning.",
    active: false,
    pro: true,
  },
  {
    key: "google_calendar",
    icon: "",
    iconBg: "#f0f2f5",
    title: "Google Calendar",
    description: "Easily add scheduled meetings to Google Calendar with a single click. A button redirects users to Google Calendar, making it simple to store and organize meetings.",
    active: false,
    pro: true,
  },
];

const IntegrationApp = () => {
  const [features, setFeatures] = useState(FEATURES_DATA);
  const [copyStatus, setCopyStatus] = useState(null);
  const [loadingKeys, setLoadingKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const { openProModal } = useGoodmeetAdmin();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await wp.apiFetch({
          path: '/goodmeet/v2/settings/integration',
          method: 'GET',
        });
  
        if (response) {
          const updatedFeatures = features.map(feature => ({
            ...feature,
            active: feature.pro && !isUpcomming() ? false : (response[feature.key] ?? feature.active),
          }));
          setFeatures(updatedFeatures);
          setLoading(false);
        }
      } catch (error) {
        console.error('API Error:', error);
      }
    };
  
    fetchSettings();
  }, []);
  
  const handleToggle = async (key,pro) => {
    if (loadingKeys.includes(key)) return;

    if (!isUpcomming() && pro) {
        openProModal();
        return; // Prevent the toggle from proceeding
      }

    const updatedFeatures = features.map(feature =>
      feature.key === key ? { ...feature, active: !feature.active } : feature
    );

    setFeatures(updatedFeatures);
    setLoadingKeys(prev => [...prev, key]);

    const settings = {};
    updatedFeatures.forEach(feature => {
      settings[feature.key] = feature.active;
    });

    try {
      const response = await wp.apiFetch({
        path: '/goodmeet/v2/settings/integration',
        method: 'POST',
        data: { goodmeet_integration_settings: settings },
      });

      if (response && response.integration_settings_saved) {
        toast.success(__('Settings updated successfully.', 'goodmeet'));
      } else {
        throw new Error('Failed to save settings.');
      }
    } catch (error) {
      console.error('API Error:', error);
      toast.error(__('Failed to update settings.', 'goodmeet'));

      const revertedFeatures = features.map(feature =>
        feature.key === key ? { ...feature, active: !feature.active } : feature
      );
      setFeatures(revertedFeatures);
    } finally {
      setLoadingKeys(prev => prev.filter(loadingKey => loadingKey !== key));
    }
  };


 if (loading) {
    return <Spinner />;
 }

  return (
    <div className="goodmeet-grid-container">
      {features.map(feature => (
        <div key={feature.key} className="goodmeet-card">
          <div className='goodmeet_ct-wrapper'>
            <div className="goodmeet-icon" style={{ background: feature.iconBg }}>
              {(() => {
                switch (feature.key) {
                  case "woocommerce":
                    return SettingIcons.woocommerce;
                  case "google_calendar":
                    return SettingIcons.google_clender;
                  case "tutor_lms":
                    return SettingIcons.tutor_lms;
                  case "woocommerce_booking":
                    return SettingIcons.woo_booking;
                  case "academy_lms":
                    return SettingIcons.academy;
                  case "learnpress_lms":
                    return <i className="dashicons-before dashicons-welcome-learn-more"></i>;
                  default:
                    return null;
                }
              })()}
            </div>

            <div className="goodmeet-title">{feature.title}</div>
          </div>

          <div className="goodmeet-description">
            {feature.description}
          </div>

          <div className="goodmeet-toggle-container">
            <span className="goodmeet-toggle-text">Toggle to enable/disable { feature.pro  && !isUpcomming() ? (<span className="goodmeet-pi-tag goodmeet_tag-addon" onClick={openProModal}>{__('Upcomming', 'goodmeet')}</span>) : ''}</span>
            <div
              className={`goodmeet_toggle ${feature.active ? 'active' : ''} ${loadingKeys.includes(feature.key) ? 'loading' : ''}`}
              onClick={() => handleToggle(feature.key,feature.pro)}
            />
          </div>
        </div>
      ))}

        <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
            style={{ marginTop: '30px' }}
        />	
    </div>
  );
};

export default IntegrationApp;
