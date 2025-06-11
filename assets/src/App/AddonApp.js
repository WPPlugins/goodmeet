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
    key: "frontend_addon",
    icon: "",
    iconBg: "#f0f2f5",
    title: "Frontend Meeting",
    description: "Allow users to schedule and manage meetings directly from the frontend. Login is required.",
    active: false,
    pro: true,
  },
  {
    key: "multivendor_addon",
    icon: "",
    iconBg: "#f0f2f5",
    title: "Multivendor Addon",
    description: "Seamlessly integrate goodmeet with Dokan, WCFM, and MultivendorX. Empower vendors to schedule and host video meetings and webinars directly from their dashboards. Unlock new revenue streams by monetizing virtual events effortlessly.",
    active: false,
    pro: true,
},

];


const AddonApp = () => {
  const [features, setFeatures] = useState(FEATURES_DATA);
  const [copyStatus, setCopyStatus] = useState(null);
  const [loadingKeys, setLoadingKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const { openProModal } = useGoodmeetAdmin();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await wp.apiFetch({
          path: '/goodmeet/v2/settings/addon',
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
        path: '/goodmeet/v2/settings/addon',
        method: 'POST',
        data: { goodmeet_addons_settings: settings },
      });

      if (response && response.addon_settings_saved) {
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

  const handleCopyShortcode = (shortcode) => {
    const tempTextArea = document.createElement('textarea');
    tempTextArea.value = shortcode;
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    document.execCommand('copy');
    document.body.removeChild(tempTextArea);

    setCopyStatus(__('Copied!', 'goodmeet'));
    setTimeout(() => setCopyStatus(null), 1500);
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
                      case "frontend_addon":
                        return SettingIcons.frontend_meeting;
                      case "multivendor_addon":
                        return SettingIcons.multivendor;
                      default:
                        return null;
                    }
                  })()}
              </div>

              <div className="goodmeet-title">{feature.title}</div>
          </div>

          <div className="goodmeet-description">
            {feature.description}

            {feature.key === "frontend_addon" && feature.active && isUpcomming() && (
              <div className="goodmeet-shortcode-wrapper">
                <p>Use the shortcode below to display the meeting dashboard:</p>
                <span className="shortcode">[goodmeet_frontend-meeting /]</span>
                <span
                  className="shortcode-copy"
                  onClick={() => handleCopyShortcode('[goodmeet_frontend-meeting /]')}
                  title="Copy Shortcode"
                >
                  <i className="dashicons dashicons-admin-page"></i>
                </span>
                {copyStatus && <span className="copy-status">{copyStatus}</span>}
              </div>
            )}
          </div>

          <div className="goodmeet-toggle-container">
            <span className="goodmeet-toggle-text">Toggle to activate/deactivate { feature.pro  && !isUpcomming() ? (<span className="goodmeet-pi-tag goodmeet_tag-addon" onClick={openProModal}>{__('Upcomming', 'goodmeet')}</span>) : ''}</span>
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

export default AddonApp;
