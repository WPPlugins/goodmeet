import React from "react";
import { Route, Routes } from "react-router-dom";
import "../scss/settings/settings.scss";
import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer, toast } from 'react-toastify';
import { GoodmeetAdminProvider } from "./GoodmeetAdminContext";
import GetProModal from "../components/common/GetProModal";
import GoogleMeetSettings from "../components/settings/GoogleMeetSettings";


function SettingsApp() {

  return (
    <>
     <GoodmeetAdminProvider>
        <Routes>
          { /* One screen; the section is the rest of the hash, e.g. #/meetings. */ }
          <Route path="/*" element={<GoogleMeetSettings />} />
        </Routes>
        <GetProModal />
      </GoodmeetAdminProvider>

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
    </>
  );
}

export default SettingsApp;