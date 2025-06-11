// MhInput.js
import React from 'react';
const { __ } = wp.i18n;
import { useGoodmeetAdmin } from "../../../App/GoodmeetAdminContext";

const MhInput = ({ label, description, type, value, onChange, name, required, maxLength, disabled, isLocked }) => {
  const { openProModal } = useGoodmeetAdmin();
  return (
    <div className="goodmeet-form-group">
      <label>
        {label}
        <small className="description">
          {description}
        </small>
      </label>
      <div className="input-wrapper">
        <input
          type={type}
          className={`form-control ${isLocked ? 'goodmeet_locked' : ''}`}
          name={name}
          value={value}
          {...(required === "yes" && { required: true })}
          {...(maxLength && { maxLength: maxLength })}
          onChange={(e) => {
            if (maxLength && e.target.value.length > maxLength) {
              return;  // Prevent input if maxLength is exceeded
            }
            onChange(name, e.target.value);
          }}
         disabled={disabled} // Apply the disabled prop here
        />
  
        { disabled && ( <div className="goodmeet-disabled" onClick={openProModal}></div>)}
       
        {isLocked ? (<span className="goodmeet-pi-tag input-pro" onClick={openProModal}>{__('Upcomming', 'goodmeet')}</span>) : ''}
    
      </div>
    </div>
  );
};

export default MhInput;
